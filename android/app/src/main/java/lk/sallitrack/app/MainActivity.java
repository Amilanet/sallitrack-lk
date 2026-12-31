package lk.sallitrack.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.WindowManager;
import android.widget.Toast;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;

import java.io.File;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Hardened native WebView host for SalliTrack LK.
 * - Serves bundled assets from https://appassets.androidplatform.net (secure origin for camera + crypto).
 * - Blocks file://, content://, cleartext HTTP, mixed content, and untrusted navigations.
 * - Restricts camera permission grants strictly to our own asset origin.
 * - Prevents screenshots / app-switcher snooping with FLAG_SECURE.
 */
public class MainActivity extends ComponentActivity {

    private static final String APP_ORIGIN = "https://appassets.androidplatform.net";
    private static final String APP_URL = APP_ORIGIN + "/assets/index.html";
    private static final int MAX_EXPORT_BYTES = 8 * 1024 * 1024; // 8 MB cap

    private WebView webView;
    private WebViewAssetLoader assetLoader;
    private ValueCallback<Uri[]> filePathCallback;
    private Uri cameraTempUri;
    private PermissionRequest pendingWebPermission;

    private ActivityResultLauncher<String> cameraPermLauncher;
    private ActivityResultLauncher<Intent> fileChooserLauncher;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Block unauthorized screenshots and Recent Apps thumbnail leakage of financial data
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);

        // Never enable remote WebView debugging in release builds
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);

        registerLaunchers();

        assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(false);

        // Strict file/content/origin lockdown
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setGeolocationEnabled(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setMediaPlaybackRequiresUserGesture(false);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(true);
        }

        // Scoped JS bridge for safe Downloads (CSV/JSON backups only)
        webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");

        webView.setWebViewClient(new WebViewClient() {
            @Nullable
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null) return true;
                String scheme = uri.getScheme();
                String host = uri.getHost();

                // Allow only our bundled HTTPS origin inside WebView
                if ("https".equalsIgnoreCase(scheme) && "appassets.androidplatform.net".equalsIgnoreCase(host)) {
                    return false;
                }

                // Allow external https links only in system browser (e.g. privacy policy / GitHub)
                if ("https".equalsIgnoreCase(scheme) && host != null) {
                    try {
                        Intent external = new Intent(Intent.ACTION_VIEW, uri);
                        external.addCategory(Intent.CATEGORY_BROWSABLE);
                        startActivity(external);
                    } catch (Exception ignored) {
                    }
                }
                // Block javascript:, file:, content:, intent:, http:// cleartext
                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    Uri origin = request.getOrigin();
                    if (origin == null || !APP_ORIGIN.equalsIgnoreCase(origin.getScheme() + "://" + origin.getHost())) {
                        request.deny();
                        return;
                    }
                    boolean wantsCamera = false;
                    for (String res : request.getResources()) {
                        if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(res)) {
                            wantsCamera = true;
                            break;
                        }
                    }
                    if (!wantsCamera) {
                        request.deny();
                        return;
                    }
                    if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.CAMERA)
                            == PackageManager.PERMISSION_GRANTED) {
                        request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                    } else {
                        pendingWebPermission = request;
                        cameraPermLauncher.launch(Manifest.permission.CAMERA);
                    }
                });
            }

            @Override
            public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                launchChooser(params);
                return true;
            }
        });

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (webView != null && webView.canGoBack()) {
                    webView.goBack();
                } else {
                    finish();
                }
            }
        });

        webView.loadUrl(APP_URL);
    }

    private void registerLaunchers() {
        cameraPermLauncher = registerForActivityResult(
                new ActivityResultContracts.RequestPermission(),
                granted -> {
                    if (pendingWebPermission != null) {
                        if (granted) {
                            pendingWebPermission.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                        } else {
                            pendingWebPermission.deny();
                            Toast.makeText(this, "Camera permission is needed to scan receipts.", Toast.LENGTH_SHORT).show();
                        }
                        pendingWebPermission = null;
                    }
                }
        );

        fileChooserLauncher = registerForActivityResult(
                new ActivityResultContracts.StartActivityForResult(),
                result -> {
                    Uri[] results = null;
                    if (result.getResultCode() == Activity.RESULT_OK) {
                        Intent data = result.getData();
                        if (data != null && data.getData() != null) {
                            results = new Uri[]{data.getData()};
                        } else if (cameraTempUri != null) {
                            results = new Uri[]{cameraTempUri};
                        }
                    }
                    if (filePathCallback != null) {
                        filePathCallback.onReceiveValue(results);
                        filePathCallback = null;
                    }
                    cameraTempUri = null;
                }
        );
    }

    private void launchChooser(WebChromeClient.FileChooserParams params) {
        Intent contentIntent = new Intent(Intent.ACTION_GET_CONTENT);
        contentIntent.addCategory(Intent.CATEGORY_OPENABLE);
        String[] types = params.getAcceptTypes();
        String accept = (types != null && types.length > 0 && types[0] != null && !types[0].isEmpty())
                ? types[0]
                : "image/*";
        contentIntent.setType(accept);

        Intent chooser = Intent.createChooser(contentIntent, "Select file or scan receipt");

        if (accept.startsWith("image/")
                && ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            try {
                File dir = new File(getCacheDir(), "receipts");
                if (!dir.exists() && !dir.mkdirs()) {
                    throw new IllegalStateException("Cannot create cache dir");
                }
                String stamp = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date());
                File photo = File.createTempFile("bill_" + stamp + "_", ".jpg", dir);
                cameraTempUri = FileProvider.getUriForFile(this, getPackageName() + ".fileprovider", photo);

                Intent cameraIntent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                cameraIntent.putExtra(MediaStore.EXTRA_OUTPUT, cameraTempUri);
                cameraIntent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cameraIntent});
            } catch (Exception ignored) {
                cameraTempUri = null;
            }
        }

        try {
            fileChooserLauncher.launch(chooser);
        } catch (Exception e) {
            if (filePathCallback != null) {
                filePathCallback.onReceiveValue(null);
                filePathCallback = null;
            }
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    /**
     * Minimal, hardened JavaScript bridge strictly for saving sanitized CSV/JSON exports.
     */
    public class AndroidBridge {
        @JavascriptInterface
        public void saveFile(@NonNull String content, @NonNull String rawFilename, @NonNull String mimeType) {
            String safeName = rawFilename.replaceAll("[^A-Za-z0-9._-]", "_");
            if (safeName.isEmpty() || safeName.startsWith(".")) {
                safeName = "sallitrack-export.txt";
            }
            if (!(safeName.endsWith(".csv") || safeName.endsWith(".json"))) {
                safeName = safeName + ".txt";
            }
            String allowedMime = ("application/json".equalsIgnoreCase(mimeType) || mimeType.toLowerCase(Locale.US).startsWith("text/csv"))
                    ? mimeType
                    : "text/plain";
            byte[] bytes = content.getBytes(StandardCharsets.UTF_8);
            if (bytes.length > MAX_EXPORT_BYTES) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Export too large", Toast.LENGTH_SHORT).show());
                return;
            }

            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Downloads.MIME_TYPE, allowedMime);
                    values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri != null) {
                        try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                            if (os != null) os.write(bytes);
                        }
                    }
                } else {
                    File out = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), safeName);
                    try (java.io.FileOutputStream fos = new java.io.FileOutputStream(out)) {
                        fos.write(bytes);
                    }
                }
                final String msg = "Saved to Downloads: " + safeName;
                runOnUiThread(() -> Toast.makeText(MainActivity.this, msg, Toast.LENGTH_LONG).show());
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Could not save file", Toast.LENGTH_SHORT).show());
            }
        }
    }
}
