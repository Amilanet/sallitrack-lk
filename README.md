# SalliTrack LK — Money Manager & Bill Scanner (PWA)

Mobile-first Sri Lankan LKR money manager with camera bill scanning, OCR auto-fill, item-by-item bill total calculation, and bilingual **English / සිංහල** support.

## Features
- **Home Dashboard**: Monthly hero card, `Scan a receipt` & `+ Add` actions, Today / This week / This year summary, interactive 7-day Daily Trend chart, Category progress bars, Recent activity, and Monthly budget progress.
- **Mobile Camera Bill Scanner (`Scan`)**:
  - Live rear camera viewfinder (`getUserMedia`) + native mobile camera/gallery fallback (`capture="environment"`).
  - Real on-device OCR via **Tesseract.js** with canvas contrast preprocessing for thermal receipts.
  - Built-in sample Sri Lankan bills (`Keells Super`, `Perera & Sons`, `Sarasavi Bookshop`, `Lanka IOC`) to test auto-fill immediately.
- **Auto-Fill Review Form (Add / Scan)**:
  - Auto-fills **Amount (LKR)**, **Merchant / Shop Name**, **Description**, **Date (`DD/MM/YYYY`)**, **Time (`HH:MM`)**, and **Category**.
  - **Item-by-Item Bill Calculator**: Extracts bill line items automatically and sums `qty × unitPrice` live as you add/edit/remove items.
  - Prominent **Category chip selector** right inside the scan screen.
  - OCR confidence alerts + tap-to-pick detected amount chips + collapsible raw OCR text.
- **History**: Search, filter by category, grouped by date, tap any bill to inspect items/receipt photo, edit, or delete.
- **Reports**: Month switcher, total & daily average, SVG donut chart, 6-month trend, top shops, CSV export.
- **Settings**: EN / සිංහල language switch, monthly budget goal, custom categories, OCR toggles, JSON backup/restore.

## Running Locally
```bash
cd /home/antigravity/sallitrack-lk
npx -y serve .
```

## Installing on Your Mobile Phone (for Real Rear Camera)
1. Deploy this folder over **HTTPS** (e.g. Netlify Drop, Vercel, or GitHub Pages).
2. Open the URL in Chrome (Android) or Safari (iOS).
3. Tap **Add to Home Screen** to install SalliTrack LK like a native mobile app.
4. All expense data stays privately on your device (`localStorage`).
