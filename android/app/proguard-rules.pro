# Keep JS bridge methods invoked by WebView
-keepclassmembers class lk.sallitrack.app.MainActivity$AndroidBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
-keepattributes *Annotation*

# Keep WebViewAssetLoader
-keep class androidx.webkit.** { *; }
