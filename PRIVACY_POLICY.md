# Privacy Policy — SalliTrack LK

**Last updated:** December 31, 2026

SalliTrack LK ("the App") is a personal money manager and receipt scanner designed to keep your financial data private on your own device.

## 1. Data Collection & Storage
- **No external accounts or servers:** SalliTrack LK does not require registration and does not transmit your expenses, budgets, notes, or scanned receipt photos to any SalliTrack developer server.
- **On-device storage:** All expenses, categories, receipt thumbnails, and settings (including an optional salted SHA-256 PIN hash) are stored locally in your device's app storage (`localStorage`).

## 2. Camera Permission (`android.permission.CAMERA`)
- The App requests camera permission solely when you tap **Scan / Camera** to photograph a receipt or bill.
- Receipt images are processed on-device (using OCR via Tesseract.js loaded over HTTPS with Subresource Integrity verification) and are never uploaded to third-party servers.

## 3. Third-Party Resources
- When online, the App fetches fonts from Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`) and OCR engine/language files from jsDelivr (`cdn.jsdelivr.net`) and Project Naptha (`tessdata.projectnaptha.com`). No personal financial entries or bill images are sent to these hosts.

## 4. Data Export & Deletion
- You can export your records at any time as **CSV** or **JSON** from Settings/Reports.
- You can permanently delete all stored expenses at any time via **Settings → Clear All Data**, or by clearing app storage / uninstalling the App.

## 5. Contact
For privacy questions or support, please open an issue at:
https://github.com/Amilanet/sallitrack-lk/issues
