/**
 * SalliTrack LK — Main Application Controller
 * Local-first money manager with camera bill scanning, OCR auto-fill & item-by-item calculation.
 */
(function () {
  'use strict';

  const STORAGE_KEYS = {
    expenses: 'sallitrack_lk_expenses_v1',
    settings: 'sallitrack_lk_settings_v1',
    categories: 'sallitrack_lk_categories_v1'
  };

  const DEFAULT_CATEGORIES = [
    { name: 'Groceries', emoji: '🧺', color: '#0D7A72' },
    { name: 'Food & Dining', emoji: '🍛', color: '#1F9D78' },
    { name: 'Transport', emoji: '🚕', color: '#2F8F9D' },
    { name: 'Fuel', emoji: '⛽', color: '#D97736' },
    { name: 'Bills & Utilities', emoji: '💡', color: '#3B6EA5' },
    { name: 'Shopping', emoji: '🛍️', color: '#C85A6A' },
    { name: 'Health', emoji: '💊', color: '#1E8A6E' },
    { name: 'Education', emoji: '📚', color: '#5E6FA8' },
    { name: 'Entertainment', emoji: '🎬', color: '#8A5FA3' },
    { name: 'Other', emoji: '📦', color: '#6E8281' }
  ];

  const I18N = {
    en: {
      nav_home: 'Home',
      nav_scan: 'Scan',
      nav_add: 'Add',
      nav_history: 'History',
      nav_reports: 'Reports',
      nav_settings: 'Settings',
      this_month: 'This month',
      scan_receipt: 'Scan a receipt',
      add: 'Add',
      today: 'Today',
      this_week: 'This week',
      this_year: 'This year',
      daily_trend: 'Daily trend',
      by_category: 'By category',
      recent_activity: 'Recent activity',
      see_all: 'See all',
      scan_title: 'Scan Bill',
      scan_ready_title: 'Ready to scan your bill',
      scan_ready_desc: 'Use mobile camera or upload a receipt photo. Shop name, date, items & total will auto-fill below.',
      camera: 'Camera',
      upload: 'Upload',
      capture_read: 'Capture & Read',
      cancel: 'Cancel',
      try_demo: 'Try sample Sri Lankan bill:',
      scan_autofill: 'Scan a bill to auto-fill below',
      reports_sub: 'Spending breakdown & insights',
      month_total: 'Total spent',
      avg_daily: 'Daily average',
      cat_share: 'Category share',
      six_month_trend: '6-month trend',
      top_shops: 'Top shops',
      export_csv: 'Export CSV Report',
      settings_sub: 'Customize SalliTrack LK',
      language: 'Language',
      language_desc: 'Switch between English and Sinhala labels',
      monthly_budget: 'Monthly budget (LKR)',
      monthly_budget_desc: 'Shows progress bar on Home screen',
      auto_sync_label: 'Auto-calculate total from items',
      auto_sync_desc: 'Sum bill items automatically into Amount',
      auto_cat_label: 'Auto-detect category',
      auto_cat_desc: 'Guess category from shop name when scanning',
      custom_categories: 'Custom categories',
      data_backup: 'Data & Backup',
      backup_json: 'Download JSON Backup',
      restore_json: 'Restore from Backup',
      load_samples: 'Load Sample Expenses',
      clear_all: 'Clear All Data',
      amount_label: 'Amount (LKR)',
      items_calc_title: 'Bill items calculator',
      add_item: '+ Add item',
      items_total: 'Calculated total',
      use_total: 'Use total',
      auto_sync_note: 'Auto-update Amount as items change',
      category_label: 'Category',
      description_label: 'Description',
      merchant_label: 'Merchant / Shop Name',
      date_label: 'Date',
      time_label: 'Time',
      payment_label: 'Payment method',
      notes_label: 'Notes (optional)',
      save_expense: 'Save Expense',
      update_expense: 'Update Expense',
      ocr_warn_total: "Couldn't read the bill total reliably. Scan again or enter the amount manually.",
      ocr_check_field: 'Check this field — OCR was uncertain.',
      ocr_note: 'OCR suggestions only. Verify values; Sinhala text may not be recognized.'
    },
    si: {
      nav_home: 'මුල් පිටුව',
      nav_scan: 'ස්කෑන්',
      nav_add: 'එකතු',
      nav_history: 'ඉතිහාසය',
      nav_reports: 'වාර්තා',
      nav_settings: 'සැකසුම්',
      this_month: 'මේ මාසය',
      scan_receipt: 'බිල් ස්කෑන් කරන්න',
      add: 'එකතු කරන්න',
      today: 'අද',
      this_week: 'මේ සතිය',
      this_year: 'මේ වසර',
      daily_trend: 'දෛනික ප්‍රවණතාව',
      by_category: 'වර්ගය අනුව',
      recent_activity: 'මෑත වියදම්',
      see_all: 'සියල්ල',
      scan_title: 'බිල් ස්කෑන්',
      scan_ready_title: 'බිල්පත ස්කෑන් කිරීමට සූදානම්',
      scan_ready_desc: 'කැමරාවෙන් ඡායාරූපයක් ගන්න හෝ upload කරන්න. කඩේ නම, දිනය, භාණ්ඩ සහ එකතුව පහතින් auto-fill වේ.',
      camera: 'කැමරාව',
      upload: 'Upload',
      capture_read: 'ඡායාරූපය ගෙන කියවන්න',
      cancel: 'අවලංගු කරන්න',
      try_demo: 'ආදර්ශ බිල්පතක් උත්සාහ කරන්න:',
      scan_autofill: 'බිල්පත ස්කෑන් කර පහතින් auto-fill කරන්න',
      reports_sub: 'වියදම් විශ්ලේෂණය',
      month_total: 'මුළු වියදම',
      avg_daily: 'දෛනික සාමාන්‍යය',
      cat_share: 'වර්ග බෙදීම',
      six_month_trend: 'මාස 6 ප්‍රවණතාව',
      top_shops: 'ප්‍රධාන වෙළඳසැල්',
      export_csv: 'CSV වාර්තාව බාගන්න',
      settings_sub: 'SalliTrack LK සැකසීම්',
      language: 'භාෂාව',
      language_desc: 'ඉංග්‍රීසි / සිංහල මාරු කරන්න',
      monthly_budget: 'මාසික අයවැය (LKR)',
      monthly_budget_desc: 'මුල් පිටුවේ අයවැය තීරුව පෙන්වයි',
      auto_sync_label: 'භාණ්ඩ වලින් එකතුව auto ගණනය කරන්න',
      auto_sync_desc: 'එකින් එක භාණ්ඩ මුළු මුදලට එකතු කරයි',
      auto_cat_label: 'වර්ගය ස්වයංක්‍රීයව හඳුනාගන්න',
      auto_cat_desc: 'කඩේ නමින් category එක auto තෝරයි',
      custom_categories: 'නව වර්ග (Categories)',
      data_backup: 'දත්ත සහ Backup',
      backup_json: 'JSON Backup බාගන්න',
      restore_json: 'Backup නැවත පූරණය කරන්න',
      load_samples: 'ආදර්ශ දත්ත පූරණය කරන්න',
      clear_all: 'සියලු දත්ත මකන්න',
      amount_label: 'මුළු මුදල (LKR)',
      items_calc_title: 'භාණ්ඩ එකින් එක ගණනය',
      add_item: '+ භාණ්ඩයක්',
      items_total: 'ගණනය කළ එකතුව',
      use_total: 'එකතුව යොදන්න',
      auto_sync_note: 'භාණ්ඩ වෙනස් කරන විට මුළු මුදල auto update වේ',
      category_label: 'වර්ගය (Category)',
      description_label: 'විස්තරය',
      merchant_label: 'කඩේ / වෙළඳසැලේ නම',
      date_label: 'දිනය',
      time_label: 'වේලාව',
      payment_label: 'ගෙවීම් ක්‍රමය',
      notes_label: 'සටහන් (අත්‍යවශ්‍ය නොවේ)',
      save_expense: 'වියදම සුරකින්න',
      update_expense: 'වියදම යාවත්කාලීන කරන්න',
      ocr_warn_total: 'බිල් එකතුව නිවැරදිව කියවීමට නොහැකි විය. නැවත ස්කෑන් කරන්න හෝ මුදල ටයිප් කරන්න.',
      ocr_check_field: 'මෙම කොටුව පරීක්ෂා කරන්න — OCR අවිනිශ්චිතයි.',
      ocr_note: 'OCR යෝජනා පමණි. කරුණාකර අගයන් පරීක්ෂා කරන්න; සිංහල අකුරු හඳුනා නොගත හැක.'
    }
  };

  // App State
  let state = {
    view: 'home',
    expenses: [],
    categories: [],
    settings: {
      lang: 'en',
      monthlyBudget: 40000,
      autoSyncItems: true,
      autoDetectCategory: true
    },
    selectedTrendDate: null,
    historyFilter: 'All',
    historyQuery: '',
    reportMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    cameraStream: null,
    editingId: null,
    // Separate form drafts for scan and add so Screenshot-2 form stays snappy & stateful
    drafts: {
      scan: createEmptyDraft(),
      add: createEmptyDraft()
    }
  };

  function createEmptyDraft() {
    const now = new Date();
    return {
      amount: '',
      description: '',
      merchant: '',
      date: formatDateDMY(now),
      time: '',
      category: 'Groceries',
      paymentMethod: 'Cash',
      notes: '',
      items: [],
      autoSync: true,
      receiptThumb: null,
      ocrStatus: null, // null | { level: 'success'|'warn', message, rawText, candidates, uncertainFields: [] }
      autofilledFields: []
    };
  }

  function t(key) {
    const dict = I18N[state.settings.lang] || I18N.en;
    return dict[key] || I18N.en[key] || key;
  }

  function uid() {
    return 'tx_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatLKR(amount) {
    const n = Number(amount) || 0;
    const isWhole = Math.abs(n - Math.round(n)) < 0.005;
    return 'LKR ' + n.toLocaleString('en-US', {
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: isWhole ? 0 : 2
    });
  }

  function formatDateDMY(dateObj) {
    const dd = String(dateObj.getDate()).padStart(2, '0');
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const yyyy = dateObj.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  function formatDateISO(dateObj) {
    const dd = String(dateObj.getDate()).padStart(2, '0');
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const yyyy = dateObj.getFullYear();
    return `${yyyy}-${mm}-${dd}`;
  }

  function dmyToIso(dmy) {
    const m = String(dmy || '').match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (!m) return formatDateISO(new Date());
    return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }

  function isoToDmy(iso) {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return formatDateDMY(new Date());
    return `${m[3]}/${m[2]}/${m[1]}`;
  }

  // ==================== SECURITY HELPERS ====================
  const SAFE_DATA_IMG_RE = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i;
  const SAFE_HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;
  const SAFE_ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const SAFE_TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
  const MAX_BACKUP_BYTES = 5 * 1024 * 1024; // 5 MB max JSON import
  const MAX_EXPENSES = 5000;
  const MAX_CATEGORIES = 60;
  const MAX_PIN_ATTEMPTS = 5;
  const PIN_LOCKOUT_MS = 30000;

  let pinFailedAttempts = 0;
  let pinLockoutUntil = 0;

  function sanitizeString(val, maxLen = 180) {
    if (typeof val !== 'string') return '';
    return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
  }

  function sanitizeImageDataUrl(url) {
    if (typeof url !== 'string') return null;
    const trimmed = url.trim();
    if (trimmed.length > 700000) return null; // ~500KB base64 cap
    return SAFE_DATA_IMG_RE.test(trimmed) ? trimmed : null;
  }

  function sanitizeHexColor(color, fallback = '#0D7A72') {
    if (typeof color !== 'string') return fallback;
    const trimmed = color.trim();
    return SAFE_HEX_COLOR_RE.test(trimmed) ? trimmed : fallback;
  }

  function csvCell(val) {
    let s = String(val ?? '').replace(/\r?\n/g, ' ');
    // Neutralize CSV formula injection (Excel/Sheets)
    if (/^[=+\-@\t\r]/.test(s)) {
      s = "'" + s;
    }
    return `"${s.replace(/"/g, '""')}"`;
  }

  function safeFilename(name, fallback = 'sallitrack-export.txt') {
    const cleaned = String(name || '').replace(/[^A-Za-z0-9._\-]/g, '_').replace(/\.+/g, '.').slice(0, 80);
    return cleaned && cleaned !== '.' ? cleaned : fallback;
  }

  function sanitizeCategory(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const name = sanitizeString(raw.name, 40);
    if (!name) return null;
    const emoji = sanitizeString(raw.emoji, 6) || '🏷️';
    const color = sanitizeHexColor(raw.color, '#0D7A72');
    return { name, emoji, color };
  }

  function sanitizeExpense(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const amount = Number(raw.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) return null;
    const dateIso = typeof raw.dateIso === 'string' && SAFE_ISO_DATE_RE.test(raw.dateIso)
      ? raw.dateIso
      : formatDateISO(new Date());
    const time = typeof raw.time === 'string' && SAFE_TIME_RE.test(raw.time) ? raw.time : '';
    const allowedPay = ['Cash', 'Card', 'LankaQR / Bank'];
    const paymentMethod = allowedPay.includes(raw.paymentMethod) ? raw.paymentMethod : 'Cash';
    const items = Array.isArray(raw.items)
      ? raw.items
          .slice(0, 60)
          .map((it) => {
            if (!it || typeof it !== 'object') return null;
            const qty = Number(it.qty);
            const unitPrice = Number(it.unitPrice);
            if (!Number.isFinite(qty) || qty <= 0 || qty > 10000) return null;
            if (!Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > 100000000) return null;
            return {
              name: sanitizeString(it.name, 80) || 'Item',
              qty: Math.round(qty * 1000) / 1000,
              unitPrice: Math.round(unitPrice * 100) / 100
            };
          })
          .filter(Boolean)
      : [];
    const receiptThumb = sanitizeImageDataUrl(raw.receiptThumb);
    const idRaw = sanitizeString(raw.id, 48).replace(/[^A-Za-z0-9_\-]/g, '');
    return {
      id: idRaw || uid(),
      amount: Math.round(amount * 100) / 100,
      merchant: sanitizeString(raw.merchant, 100),
      description: sanitizeString(raw.description, 140),
      category: sanitizeString(raw.category, 40) || 'Other',
      dateIso,
      time,
      paymentMethod,
      notes: sanitizeString(raw.notes, 300),
      items,
      receiptThumb,
      hasReceipt: Boolean(raw.hasReceipt || receiptThumb),
      createdAt: Number.isFinite(Number(raw.createdAt)) ? Number(raw.createdAt) : Date.now()
    };
  }

  function sanitizeSettings(raw) {
    const base = {
      lang: 'en',
      monthlyBudget: 40000,
      autoSyncItems: true,
      autoDetectCategory: true,
      pinHash: '',
      pinSalt: ''
    };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    base.lang = raw.lang === 'si' ? 'si' : 'en';
    const budget = Number(raw.monthlyBudget);
    base.monthlyBudget = Number.isFinite(budget) && budget >= 0 && budget <= 1000000000 ? budget : 40000;
    base.autoSyncItems = typeof raw.autoSyncItems === 'boolean' ? raw.autoSyncItems : true;
    base.autoDetectCategory = typeof raw.autoDetectCategory === 'boolean' ? raw.autoDetectCategory : true;
    // Never import arbitrary PIN credentials from untrusted JSON backups; only allow locally stored valid hex
    if (typeof raw.pinHash === 'string' && /^[a-f0-9]{64}$/.test(raw.pinHash) &&
        typeof raw.pinSalt === 'string' && /^[a-f0-9]{32}$/.test(raw.pinSalt)) {
      base.pinHash = raw.pinHash;
      base.pinSalt = raw.pinSalt;
    }
    return base;
  }

  function bytesToHex(bytes) {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function generateSaltHex() {
    const arr = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return bytesToHex(arr);
  }

  async function hashPin(pin, saltHex) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Secure crypto unavailable in this browser context');
    }
    const enc = new TextEncoder().encode(`${saltHex}:SalliTrackLK:${String(pin)}`);
    let buf = await window.crypto.subtle.digest('SHA-256', enc);
    // Stretch hash across multiple rounds to slow offline guessing
    for (let i = 0; i < 1000; i++) {
      buf = await window.crypto.subtle.digest('SHA-256', buf);
    }
    return bytesToHex(new Uint8Array(buf));
  }

  function safeEqualHex(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }

  function getCategoryObj(name) {
    const found =
      state.categories.find((c) => c.name === name) ||
      DEFAULT_CATEGORIES.find((c) => c.name === name) || { name: sanitizeString(name, 40) || 'Other', emoji: '📦', color: '#6E8281' };
    return { ...found, color: sanitizeHexColor(found.color, '#6E8281') };
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // Persistence (with strict schema sanitization)
  function loadState() {
    try {
      const savedSettings = localStorage.getItem(STORAGE_KEYS.settings);
      if (savedSettings) {
        state.settings = sanitizeSettings(JSON.parse(savedSettings));
      } else {
        state.settings = sanitizeSettings(state.settings);
      }
      const savedCats = localStorage.getItem(STORAGE_KEYS.categories);
      if (savedCats) {
        const parsedCats = JSON.parse(savedCats);
        const cleanCats = Array.isArray(parsedCats) ? parsedCats.slice(0, MAX_CATEGORIES).map(sanitizeCategory).filter(Boolean) : [];
        state.categories = cleanCats.length > 0 ? cleanCats : [...DEFAULT_CATEGORIES];
      } else {
        state.categories = [...DEFAULT_CATEGORIES];
      }
      const savedTx = localStorage.getItem(STORAGE_KEYS.expenses);
      if (savedTx) {
        const parsedTx = JSON.parse(savedTx);
        state.expenses = Array.isArray(parsedTx) ? parsedTx.slice(0, MAX_EXPENSES).map(sanitizeExpense).filter(Boolean) : [];
      } else {
        state.expenses = buildSampleExpenses();
        saveExpenses();
      }
    } catch (err) {
      state.settings = sanitizeSettings(null);
      state.categories = [...DEFAULT_CATEGORIES];
      state.expenses = buildSampleExpenses();
    }
  }

  function saveExpenses() {
    try {
      localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(state.expenses));
    } catch (e) {
      showToast('Storage almost full — try exporting backup');
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
    } catch (e) {}
  }

  function saveCategories() {
    try {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(state.categories));
    } catch (e) {}
  }

  function buildSampleExpenses() {
    const today = new Date();
    const d = (daysAgo) => {
      const x = new Date(today);
      x.setDate(x.getDate() - daysAgo);
      return formatDateISO(x);
    };

    return [
      {
        id: uid(),
        amount: 2770,
        merchant: 'Keells Super - Gampaha',
        description: 'Keells Super · 5 items',
        category: 'Groceries',
        dateIso: d(0),
        time: '10:15',
        paymentMethod: 'Card',
        notes: 'Weekly kitchen items',
        hasReceipt: true,
        items: [
          { name: 'Anchor Full Cream 400g', qty: 1, unitPrice: 1120 },
          { name: 'Red Raw Rice 1kg', qty: 2, unitPrice: 245 },
          { name: 'Samaposha 200g', qty: 2, unitPrice: 190 },
          { name: 'Fresh Eggs', qty: 10, unitPrice: 48 },
          { name: 'Dilmah Tea 200g', qty: 1, unitPrice: 300 }
        ],
        createdAt: Date.now() - 1000 * 60 * 40
      },
      {
        id: uid(),
        amount: 1290,
        merchant: 'Perera & Sons',
        description: 'Lunch & short eats',
        category: 'Food & Dining',
        dateIso: d(1),
        time: '13:20',
        paymentMethod: 'Cash',
        notes: '',
        hasReceipt: true,
        items: [
          { name: 'Chicken Rice & Curry', qty: 2, unitPrice: 480 },
          { name: 'Fish Bun', qty: 3, unitPrice: 110 }
        ],
        createdAt: Date.now() - 1000 * 60 * 60 * 24
      },
      {
        id: uid(),
        amount: 1555,
        merchant: 'Lanka IOC - Kadawatha',
        description: 'Petrol 92 Octane 5L',
        category: 'Fuel',
        dateIso: d(3),
        time: '08:45',
        paymentMethod: 'Card',
        notes: '',
        hasReceipt: true,
        items: [{ name: 'Petrol 92 Octane', qty: 5, unitPrice: 311 }],
        createdAt: Date.now() - 1000 * 60 * 60 * 72
      },
      {
        id: uid(),
        amount: 500,
        merchant: 'Yakkala Book Shop',
        description: 'Notebooks & pens',
        category: 'Education',
        dateIso: d(6),
        time: '16:10',
        paymentMethod: 'Cash',
        notes: '',
        hasReceipt: true,
        items: [{ name: 'Exercise Books', qty: 2, unitPrice: 250 }],
        createdAt: Date.now() - 1000 * 60 * 60 * 144
      }
    ];
  }

  // Translation helper
  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === state.settings.lang);
    });
  }

  // Header date
  function updateHeaderDate() {
    const now = new Date();
    const el = document.getElementById('headerDate');
    if (el) {
      el.textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
      });
    }
  }

  // Navigation
  function switchView(viewName, options = {}) {
    if (viewName !== 'scan') stopCamera();

    state.view = viewName;
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    if (viewName === 'home') renderHome();
    if (viewName === 'scan') {
      state.drafts.scan.autoSync = state.settings.autoSyncItems;
      renderExpenseForm('scan');
    }
    if (viewName === 'add') {
      if (!options.keepEdit) {
        state.editingId = null;
        document.getElementById('addPageTitle').textContent = t('add');
        state.drafts.add.autoSync = state.settings.autoSyncItems;
      }
      renderExpenseForm('add');
    }
    if (viewName === 'history') renderHistory();
    if (viewName === 'reports') renderReports();
    if (viewName === 'settings') renderSettings();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== HOME VIEW ====================
  function renderHome() {
    const now = new Date();
    const todayIso = formatDateISO(now);
    const year = now.getFullYear();
    const month = now.getMonth();

    // Start of current week (Monday)
    const weekStart = new Date(now);
    const dayIdx = (now.getDay() + 6) % 7;
    weekStart.setDate(now.getDate() - dayIdx);
    weekStart.setHours(0, 0, 0, 0);
    const weekStartIso = formatDateISO(weekStart);

    let todaySum = 0;
    let weekSum = 0;
    let monthSum = 0;
    let yearSum = 0;
    const catTotals = {};

    state.expenses.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      const iso = tx.dateIso || todayIso;
      if (iso === todayIso) todaySum += amt;
      if (iso >= weekStartIso && iso <= todayIso) weekSum += amt;
      const [y, m] = iso.split('-').map(Number);
      if (y === year) yearSum += amt;
      if (y === year && m - 1 === month) {
        monthSum += amt;
        catTotals[tx.category] = (catTotals[tx.category] || 0) + amt;
      }
    });

    document.getElementById('homeMonthTotal').textContent = formatLKR(monthSum);
    document.getElementById('statToday').textContent = formatLKR(todaySum);
    document.getElementById('statWeek').textContent = formatLKR(weekSum);
    document.getElementById('statYear').textContent = formatLKR(yearSum);

    // Budget bar
    const budgetWrap = document.getElementById('homeBudgetWrap');
    const budget = Number(state.settings.monthlyBudget) || 0;
    if (budget > 0) {
      const pct = Math.min(100, Math.round((monthSum / budget) * 100));
      const realPct = Math.round((monthSum / budget) * 100);
      budgetWrap.classList.remove('hidden');
      document.getElementById('homeBudgetText').textContent = `Budget ${formatLKR(budget)}`;
      document.getElementById('homeBudgetPct').textContent = `${realPct}%`;
      const fill = document.getElementById('homeBudgetFill');
      fill.style.width = `${pct}%`;
      fill.classList.toggle('over', realPct > 100);
    } else {
      budgetWrap.classList.add('hidden');
    }

    // 7-day trend chart
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const dObj = new Date(now);
      dObj.setDate(now.getDate() - i);
      const iso = formatDateISO(dObj);
      const sum = state.expenses
        .filter((tx) => tx.dateIso === iso)
        .reduce((s, tx) => s + (Number(tx.amount) || 0), 0);
      days.push({ iso, dayNum: dObj.getDate(), label: dObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), sum, isToday: i === 0 });
    }
    const maxVal = Math.max(...days.map((d) => d.sum), 1);
    const activeIso = state.selectedTrendDate || todayIso;
    const activeDay = days.find((d) => d.iso === activeIso) || days[days.length - 1];
    document.getElementById('trendTooltip').textContent = `${activeDay.isToday ? t('today') : activeDay.label}: ${formatLKR(activeDay.sum)}`;

    const trendHost = document.getElementById('dailyTrendChart');
    trendHost.innerHTML = days
      .map((d) => {
        const hPct = d.sum > 0 ? Math.max(14, Math.round((d.sum / maxVal) * 100)) : 7;
        const cls = ['trend-col', d.isToday ? 'today' : '', d.iso === activeIso ? 'selected' : ''].join(' ').trim();
        return `
          <div class="${cls}" data-iso="${d.iso}" role="button" tabindex="0" aria-label="${d.label}: ${formatLKR(d.sum)}">
            <div class="trend-bar-track">
              <div class="trend-bar" style="height:${hPct}%"></div>
            </div>
            <span class="trend-day">${d.dayNum}</span>
          </div>
        `;
      })
      .join('');

    trendHost.querySelectorAll('.trend-col').forEach((col) => {
      col.addEventListener('click', () => {
        state.selectedTrendDate = col.dataset.iso;
        renderHome();
      });
    });

    // Category breakdown
    const catEntries = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const catHost = document.getElementById('homeCategoryList');
    if (catEntries.length === 0) {
      catHost.innerHTML = `<div class="empty-state" style="padding:12px 0;"><p style="margin:0;">No spending recorded this month yet.</p></div>`;
      document.getElementById('topCategoryNote').textContent = '';
    } else {
      const topAmt = catEntries[0][1];
      catHost.innerHTML = catEntries
        .slice(0, 5)
        .map(([name, val]) => {
          const cat = getCategoryObj(name);
          const wPct = Math.max(6, Math.round((val / topAmt) * 100));
          return `
            <div>
              <div class="cat-row-top">
                <span class="cat-row-name"><span>${escapeHtml(cat.emoji)}</span><span>${escapeHtml(name)}</span></span>
                <span class="cat-row-amount">${formatLKR(val)}</span>
              </div>
              <div class="cat-track"><div class="cat-fill" style="width:${wPct}%"></div></div>
            </div>
          `;
        })
        .join('');
      document.getElementById('topCategoryNote').textContent = `Top category: ${catEntries[0][0]}`;
    }

    // Recent activity
    const recent = [...state.expenses]
      .sort((a, b) => (b.dateIso || '').localeCompare(a.dateIso || '') || (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 5);
    const recentHost = document.getElementById('homeRecentList');
    if (recent.length === 0) {
      recentHost.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🧾</div>
          <p>No expenses yet. Scan your first bill!</p>
          <button class="btn btn-primary btn-sm" id="btnEmptyScan" type="button">Scan a receipt</button>
        </div>
      `;
      const btnEmpty = document.getElementById('btnEmptyScan');
      if (btnEmpty) btnEmpty.addEventListener('click', () => switchView('scan'));
    } else {
      recentHost.innerHTML = recent.map(renderTxRow).join('');
      attachTxRowClicks(recentHost);
    }
  }

  function renderTxRow(tx) {
    const cat = getCategoryObj(tx.category);
    const title = tx.merchant || tx.description || tx.category;
    const sub = tx.description && tx.description !== title ? tx.description : `${cat.name} · ${isoToDmy(tx.dateIso)}`;
    const hasReceipt = tx.hasReceipt || tx.receiptThumb;
    return `
      <button class="tx-item" type="button" data-tx-id="${escapeHtml(tx.id)}">
        <div class="tx-icon">${escapeHtml(cat.emoji)}</div>
        <div class="tx-info">
          <div class="tx-title">${escapeHtml(title)}</div>
          <div class="tx-sub">${escapeHtml(sub)}</div>
        </div>
        <div class="tx-right">
          <div class="tx-amount">${formatLKR(tx.amount)}</div>
          <div class="tx-badges">
            ${tx.items && tx.items.length > 0 ? `<span>${tx.items.length} item${tx.items.length === 1 ? '' : 's'}</span>` : ''}
            ${hasReceipt ? `<span title="Receipt scanned">🧾</span>` : ''}
          </div>
        </div>
      </button>
    `;
  }

  function attachTxRowClicks(container) {
    container.querySelectorAll('.tx-item').forEach((el) => {
      el.addEventListener('click', () => openExpenseModal(el.dataset.txId));
    });
  }

  // ==================== EXPENSE FORM (Screenshot 2 exact style + Item Calc + Category Picker!) ====================
  function renderExpenseForm(mode) {
    const hostId = mode === 'scan' ? 'scanFormHost' : 'addFormHost';
    const host = document.getElementById(hostId);
    if (!host) return;
    const draft = state.drafts[mode];
    const itemsTotal = draft.items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.unitPrice) || 0), 0);
    const isAutofilled = (f) => draft.autofilledFields.includes(f);
    const isUncertain = (f) => draft.ocrStatus && draft.ocrStatus.uncertainFields && draft.ocrStatus.uncertainFields.includes(f);

    const safeThumb = sanitizeImageDataUrl(draft.receiptThumb);
    const receiptStripHtml = safeThumb
      ? `
        <div class="receipt-strip">
          <img src="${safeThumb}" alt="Receipt" class="receipt-thumb" id="${mode}_thumbPreview" />
          <div class="receipt-strip-info">
            <div class="receipt-strip-title">Scanned Bill Ready</div>
            <div class="receipt-strip-sub">Tap thumbnail to zoom · Edit any field below</div>
          </div>
          <button class="btn btn-outline btn-sm" type="button" id="${mode}_clearReceipt">Clear</button>
        </div>
      `
      : '';

    const ocrAlertHtml = draft.ocrStatus
      ? `
        <div class="ocr-alert ${draft.ocrStatus.level}">
          <span style="font-size:16px;line-height:1;">${draft.ocrStatus.level === 'success' ? '✅' : '⚠️'}</span>
          <div>
            <strong>${escapeHtml(draft.ocrStatus.message)}</strong>
            ${draft.ocrStatus.sub ? `<div style="margin-top:3px;font-size:12px;opacity:0.9;">${escapeHtml(draft.ocrStatus.sub)}</div>` : ''}
          </div>
        </div>
      `
      : '';

    const candidateChipsHtml =
      draft.ocrStatus && draft.ocrStatus.candidates && draft.ocrStatus.candidates.length > 0
        ? `
          <div style="margin-top:8px;">
            <span style="font-size:11px;font-weight:700;color:var(--text-muted);">Detected numbers (tap to use):</span>
            <div class="ocr-tap-tokens" style="padding:5px 0 0;">
              ${draft.ocrStatus.candidates
                .map((amt) => `<button type="button" class="token-chip" data-pick-amt="${amt}">${formatLKR(amt)}</button>`)
                .join('')}
            </div>
          </div>
        `
        : '';

    const rawOcrHtml =
      draft.ocrStatus && draft.ocrStatus.rawText
        ? `
          <details class="raw-ocr-details">
            <summary>
              <span>View raw scanned bill text</span>
              <span>▾</span>
            </summary>
            <div class="raw-ocr-body">${escapeHtml(draft.ocrStatus.rawText)}</div>
          </details>
        `
        : '';

    const itemsRowsHtml =
      draft.items.length > 0
        ? `
          <div class="items-list" id="${mode}_itemsList">
            ${draft.items
              .map((it, idx) => {
                const lineSum = (Number(it.qty) || 0) * (Number(it.unitPrice) || 0);
                return `
                <div class="item-row" data-idx="${idx}">
                  <div class="item-row-top">
                    <input class="item-input" data-field="name" type="text" placeholder="Item name" value="${escapeHtml(it.name)}" />
                    <button class="item-del" type="button" data-del-idx="${idx}" aria-label="Remove item">×</button>
                  </div>
                  <div class="item-row-bottom">
                    <input class="item-input num" data-field="qty" type="number" min="0.1" step="any" aria-label="Quantity" placeholder="Qty" value="${it.qty}" />
                    <span class="item-math-sep">×</span>
                    <input class="item-input num" data-field="unitPrice" type="number" min="0" step="0.01" aria-label="Unit price" placeholder="Unit LKR" value="${it.unitPrice === '' ? '' : it.unitPrice}" />
                    <span class="item-line-total" id="${mode}_lineSum_${idx}">${formatLKR(lineSum)}</span>
                  </div>
                </div>
              `;
              })
              .join('')}
          </div>
        `
        : `<p class="ocr-note" style="margin:0 0 10px;">No items added yet. Tap <strong>+ Add item</strong> to calculate your bill item by item (or scan a bill to auto-extract items!).</p>`;

    host.innerHTML = `
      <form class="form-card" id="${mode}_expenseForm" novalidate>
        ${receiptStripHtml}
        ${ocrAlertHtml}

        <!-- Amount (LKR) * -->
        <div class="field">
          <label class="field-label" for="${mode}_amount">
            <span>${t('amount_label')} <span class="req">*</span></span>
            ${isAutofilled('amount') ? `<span class="auto-tag">Auto-filled</span>` : isUncertain('amount') ? `<span class="check-tag">Check</span>` : ''}
          </label>
          <input
            id="${mode}_amount"
            class="input input-amount ${isUncertain('amount') ? 'is-warn' : isAutofilled('amount') ? 'is-autofilled' : ''}"
            type="number"
            inputmode="decimal"
            step="0.01"
            min="0"
            placeholder="0.00"
            value="${escapeHtml(draft.amount)}"
          />
          ${isUncertain('amount') ? `<div class="ocr-inline-warn">${t('ocr_warn_total')}</div>` : ''}
          ${candidateChipsHtml}
        </div>

        <!-- Item-by-Item Bill Calculator -->
        <div class="items-calc-box">
          <div class="items-calc-header">
            <span class="items-calc-title">🧮 ${t('items_calc_title')}</span>
            <button type="button" class="btn btn-mint btn-sm" id="${mode}_addItemBtn">${t('add_item')}</button>
          </div>
          ${itemsRowsHtml}
          <div class="items-calc-footer">
            <div>
              <div class="items-sum-label">${t('items_total')} (${draft.items.length})</div>
              <div class="items-sum-value" id="${mode}_itemsSum">${formatLKR(itemsTotal)}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="${mode}_useItemsSum" ${itemsTotal <= 0 ? 'disabled' : ''}>
              ${t('use_total')}
            </button>
          </div>
          <label class="sync-toggle">
            <input type="checkbox" id="${mode}_autoSync" ${draft.autoSync ? 'checked' : ''} />
            <span>${t('auto_sync_note')}</span>
          </label>
        </div>

        <!-- Category Selector right in scan/add form! -->
        <div class="field">
          <label class="field-label">
            <span>${t('category_label')} <span class="req">*</span></span>
            ${isAutofilled('category') ? `<span class="auto-tag">Auto-detected</span>` : ''}
          </label>
          <div class="cat-chips" id="${mode}_catChips">
            ${state.categories
              .map(
                (c) => `
                <button type="button" class="cat-chip ${draft.category === c.name ? 'active' : ''}" data-cat="${escapeHtml(c.name)}">
                  <span class="emoji">${escapeHtml(c.emoji)}</span>
                  <span>${escapeHtml(c.name)}</span>
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <!-- Description * -->
        <div class="field">
          <label class="field-label" for="${mode}_desc">
            <span>${t('description_label')} <span class="req">*</span></span>
            ${isAutofilled('description') ? `<span class="auto-tag">Auto-filled</span>` : ''}
          </label>
          <input
            id="${mode}_desc"
            class="input ${isAutofilled('description') ? 'is-autofilled' : ''}"
            type="text"
            placeholder="e.g. Keells Super · Groceries"
            value="${escapeHtml(draft.description)}"
          />
        </div>

        <!-- Merchant / Shop Name -->
        <div class="field">
          <label class="field-label" for="${mode}_merchant">
            <span>${t('merchant_label')}</span>
            ${isAutofilled('merchant') ? `<span class="auto-tag">Auto-filled</span>` : isUncertain('merchant') ? `<span class="check-tag">Check</span>` : ''}
          </label>
          <input
            id="${mode}_merchant"
            class="input ${isUncertain('merchant') ? 'is-warn' : isAutofilled('merchant') ? 'is-autofilled' : ''}"
            type="text"
            placeholder="e.g. Keells Super, Perera & Sons"
            value="${escapeHtml(draft.merchant)}"
          />
          ${isUncertain('merchant') ? `<div class="ocr-inline-warn">${t('ocr_check_field')}</div>` : ''}
        </div>

        <!-- Date * & Time (Screenshot 2 format: DD/MM/YYYY & HH:MM) -->
        <div class="field-row-2 field">
          <div>
            <label class="field-label" for="${mode}_date">
              <span>${t('date_label')} <span class="req">*</span></span>
            </label>
            <input
              id="${mode}_date"
              class="input"
              type="text"
              placeholder="DD/MM/YYYY"
              value="${escapeHtml(draft.date)}"
            />
          </div>
          <div>
            <label class="field-label" for="${mode}_time">
              <span>${t('time_label')}</span>
            </label>
            <input
              id="${mode}_time"
              class="input"
              type="text"
              placeholder="HH:MM"
              value="${escapeHtml(draft.time)}"
            />
          </div>
        </div>

        <!-- Payment method -->
        <div class="field">
          <label class="field-label" for="${mode}_payment">${t('payment_label')}</label>
          <select id="${mode}_payment" class="select">
            <option value="Cash" ${draft.paymentMethod === 'Cash' ? 'selected' : ''}>💵 Cash</option>
            <option value="Card" ${draft.paymentMethod === 'Card' ? 'selected' : ''}>💳 Card (Debit / Credit)</option>
            <option value="LankaQR / Bank" ${draft.paymentMethod === 'LankaQR / Bank' ? 'selected' : ''}>📱 LankaQR / Bank Transfer</option>
          </select>
        </div>

        <!-- Notes -->
        <div class="field">
          <label class="field-label" for="${mode}_notes">${t('notes_label')}</label>
          <textarea id="${mode}_notes" class="textarea" placeholder="Add any extra note...">${escapeHtml(draft.notes)}</textarea>
        </div>

        <p class="ocr-note">${t('ocr_note')}</p>
        ${rawOcrHtml}

        <div class="mt-14" style="display:flex;gap:10px;">
          <button type="submit" class="btn btn-primary btn-block">
            ${mode === 'add' && state.editingId ? t('update_expense') : t('save_expense')}
          </button>
          ${mode === 'add' && state.editingId ? `<button type="button" class="btn btn-outline" id="${mode}_cancelEdit">Cancel</button>` : ''}
        </div>
      </form>
    `;

    bindFormEvents(mode);
  }

  function bindFormEvents(mode) {
    const draft = state.drafts[mode];
    const form = document.getElementById(`${mode}_expenseForm`);
    const amtInput = document.getElementById(`${mode}_amount`);
    const descInput = document.getElementById(`${mode}_desc`);
    const merchInput = document.getElementById(`${mode}_merchant`);
    const dateInput = document.getElementById(`${mode}_date`);
    const timeInput = document.getElementById(`${mode}_time`);
    const paySelect = document.getElementById(`${mode}_payment`);
    const notesInput = document.getElementById(`${mode}_notes`);
    const syncCheck = document.getElementById(`${mode}_autoSync`);

    amtInput.addEventListener('input', () => {
      draft.amount = amtInput.value;
      amtInput.classList.remove('is-warn');
    });
    descInput.addEventListener('input', () => { draft.description = descInput.value; });
    merchInput.addEventListener('input', () => {
      draft.merchant = merchInput.value;
      merchInput.classList.remove('is-warn');
    });
    dateInput.addEventListener('input', () => { draft.date = dateInput.value; });
    timeInput.addEventListener('input', () => { draft.time = timeInput.value; });
    paySelect.addEventListener('change', () => { draft.paymentMethod = paySelect.value; });
    notesInput.addEventListener('input', () => { draft.notes = notesInput.value; });
    syncCheck.addEventListener('change', () => {
      draft.autoSync = syncCheck.checked;
      if (draft.autoSync) recalcItemsSum(mode, true);
    });

    // Receipt thumb zoom & clear
    const thumb = document.getElementById(`${mode}_thumbPreview`);
    if (thumb) thumb.addEventListener('click', () => openReceiptZoomModal(draft.receiptThumb));
    const clearRec = document.getElementById(`${mode}_clearReceipt`);
    if (clearRec) {
      clearRec.addEventListener('click', () => {
        draft.receiptThumb = null;
        draft.ocrStatus = null;
        draft.autofilledFields = [];
        resetScanPreview();
        renderExpenseForm(mode);
      });
    }

    // Tap candidate amount chip
    form.querySelectorAll('[data-pick-amt]').forEach((chip) => {
      chip.addEventListener('click', () => {
        draft.amount = String(chip.dataset.pickAmt);
        amtInput.value = draft.amount;
        amtInput.classList.remove('is-warn');
        amtInput.classList.add('is-autofilled');
        showToast(`Amount set to ${formatLKR(draft.amount)}`);
      });
    });

    // Category chips
    form.querySelectorAll('.cat-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        draft.category = chip.dataset.cat;
        form.querySelectorAll('.cat-chip').forEach((c) => c.classList.toggle('active', c === chip));
      });
    });

    // Add line item
    document.getElementById(`${mode}_addItemBtn`).addEventListener('click', () => {
      draft.items.push({ name: '', qty: 1, unitPrice: '' });
      renderExpenseForm(mode);
      const rows = document.querySelectorAll(`#${mode}_itemsList .item-row`);
      if (rows.length) {
        const last = rows[rows.length - 1].querySelector('input[data-field="name"]');
        if (last) last.focus();
      }
    });

    // Use sum button
    document.getElementById(`${mode}_useItemsSum`).addEventListener('click', () => {
      recalcItemsSum(mode, true);
      showToast('Total updated from bill items!');
    });

    // Line item live edit & delete
    const itemsList = document.getElementById(`${mode}_itemsList`);
    if (itemsList) {
      itemsList.querySelectorAll('.item-row').forEach((row) => {
        const idx = Number(row.dataset.idx);
        row.querySelectorAll('.item-input').forEach((inp) => {
          inp.addEventListener('input', () => {
            const field = inp.dataset.field;
            if (field === 'name') {
              draft.items[idx].name = inp.value;
            } else if (field === 'qty') {
              draft.items[idx].qty = parseFloat(inp.value) || 0;
            } else if (field === 'unitPrice') {
              draft.items[idx].unitPrice = inp.value === '' ? '' : parseFloat(inp.value) || 0;
            }
            recalcItemsSum(mode, draft.autoSync);
          });
        });
      });

      itemsList.querySelectorAll('[data-del-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.delIdx);
          draft.items.splice(idx, 1);
          recalcItemsSum(mode, draft.autoSync);
          renderExpenseForm(mode);
        });
      });
    }

    const cancelEditBtn = document.getElementById(`${mode}_cancelEdit`);
    if (cancelEditBtn) {
      cancelEditBtn.addEventListener('click', () => {
        state.editingId = null;
        state.drafts.add = createEmptyDraft();
        document.getElementById('addPageTitle').textContent = t('add');
        renderExpenseForm('add');
      });
    }

    // Submit save
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSaveExpense(mode);
    });
  }

  function recalcItemsSum(mode, applyToAmount) {
    const draft = state.drafts[mode];
    let total = 0;
    draft.items.forEach((it, idx) => {
      const lineSum = Math.round(((Number(it.qty) || 0) * (Number(it.unitPrice) || 0)) * 100) / 100;
      total += lineSum;
      const lineEl = document.getElementById(`${mode}_lineSum_${idx}`);
      if (lineEl) lineEl.textContent = formatLKR(lineSum);
    });
    const sum = Math.round(total * 100) / 100;
    const sumEl = document.getElementById(`${mode}_itemsSum`);
    if (sumEl) sumEl.textContent = formatLKR(sum);
    const useBtn = document.getElementById(`${mode}_useItemsSum`);
    if (useBtn) useBtn.disabled = sum <= 0;

    if (applyToAmount && sum > 0) {
      draft.amount = String(sum);
      const amtInput = document.getElementById(`${mode}_amount`);
      if (amtInput) {
        amtInput.value = draft.amount;
        amtInput.classList.remove('is-warn');
        amtInput.classList.add('is-autofilled');
      }
    }
  }

  function handleSaveExpense(mode) {
    const draft = state.drafts[mode];
    const amount = parseFloat(draft.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast('Please enter a valid Amount (LKR)');
      const el = document.getElementById(`${mode}_amount`);
      if (el) { el.focus(); el.classList.add('is-warn'); }
      return;
    }

    const merchant = (draft.merchant || '').trim();
    const description = (draft.description || merchant || draft.category).trim();
    const dateIso = dmyToIso(draft.date);
    const cleanItems = draft.items
      .filter((it) => (it.name || '').trim() || (Number(it.unitPrice) || 0) > 0)
      .map((it) => ({
        name: (it.name || 'Item').trim(),
        qty: Number(it.qty) || 1,
        unitPrice: Number(it.unitPrice) || 0
      }));

    if (mode === 'add' && state.editingId) {
      const idx = state.expenses.findIndex((tx) => tx.id === state.editingId);
      if (idx !== -1) {
        state.expenses[idx] = {
          ...state.expenses[idx],
          amount: Math.round(amount * 100) / 100,
          merchant,
          description,
          category: draft.category,
          dateIso,
          time: draft.time.trim(),
          paymentMethod: draft.paymentMethod,
          notes: draft.notes.trim(),
          items: cleanItems,
          receiptThumb: draft.receiptThumb || state.expenses[idx].receiptThumb,
          hasReceipt: Boolean(draft.receiptThumb || state.expenses[idx].hasReceipt)
        };
      }
      state.editingId = null;
      document.getElementById('addPageTitle').textContent = t('add');
      showToast('Expense updated!');
    } else {
      const newTx = {
        id: uid(),
        amount: Math.round(amount * 100) / 100,
        merchant,
        description,
        category: draft.category,
        dateIso,
        time: draft.time.trim() || new Date().toTimeString().slice(0, 5),
        paymentMethod: draft.paymentMethod,
        notes: draft.notes.trim(),
        items: cleanItems,
        receiptThumb: draft.receiptThumb || null,
        hasReceipt: Boolean(draft.receiptThumb),
        createdAt: Date.now()
      };
      state.expenses.unshift(newTx);
      showToast(`Saved ${formatLKR(newTx.amount)} to ${newTx.category}!`);
    }

    saveExpenses();
    state.drafts[mode] = createEmptyDraft();
    state.drafts[mode].autoSync = state.settings.autoSyncItems;
    if (mode === 'scan') resetScanPreview();
    switchView('home');
  }

  // ==================== CAMERA & OCR SCANNING ====================
  function resetScanPreview() {
    const img = document.getElementById('capturedPreview');
    const idle = document.getElementById('cameraIdle');
    const guide = document.getElementById('scanGuide');
    const prog = document.getElementById('scanProgress');
    if (img) { img.classList.add('hidden'); img.src = ''; }
    if (guide) guide.classList.add('hidden');
    if (prog) prog.classList.add('hidden');
    if (idle) idle.classList.remove('hidden');
  }

  async function openCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      // Graceful fallback to native mobile rear-camera picker!
      document.getElementById('receiptFileInput').click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1600 } },
        audio: false
      });
      state.cameraStream = stream;
      const video = document.getElementById('cameraVideo');
      video.srcObject = stream;
      video.classList.remove('hidden');
      document.getElementById('cameraIdle').classList.add('hidden');
      document.getElementById('capturedPreview').classList.add('hidden');
      document.getElementById('scanGuide').classList.remove('hidden');
      document.getElementById('scanIdleControls').classList.add('hidden');
      document.getElementById('scanLiveControls').classList.remove('hidden');
    } catch (err) {
      showToast('Opening mobile camera picker...');
      document.getElementById('receiptFileInput').click();
    }
  }

  function stopCamera() {
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach((t) => t.stop());
      state.cameraStream = null;
    }
    const video = document.getElementById('cameraVideo');
    if (video) {
      video.pause();
      video.srcObject = null;
      video.classList.add('hidden');
    }
    const idleCtrl = document.getElementById('scanIdleControls');
    const liveCtrl = document.getElementById('scanLiveControls');
    const guide = document.getElementById('scanGuide');
    if (idleCtrl) idleCtrl.classList.remove('hidden');
    if (liveCtrl) liveCtrl.classList.add('hidden');
    if (guide) guide.classList.add('hidden');
    const prev = document.getElementById('capturedPreview');
    const idle = document.getElementById('cameraIdle');
    if (prev && prev.classList.contains('hidden') && idle) {
      idle.classList.remove('hidden');
    }
  }

  async function captureCameraFrame() {
    const video = document.getElementById('cameraVideo');
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    stopCamera();
    await processBillImage(dataUrl);
  }

  function showCapturedPreview(dataUrl) {
    const img = document.getElementById('capturedPreview');
    img.src = dataUrl;
    img.classList.remove('hidden');
    document.getElementById('cameraIdle').classList.add('hidden');
    document.getElementById('cameraVideo').classList.add('hidden');
    document.getElementById('scanGuide').classList.add('hidden');
  }

  function setScanProgress(visible, statusText, pct) {
    const wrap = document.getElementById('scanProgress');
    if (!visible) { wrap.classList.add('hidden'); return; }
    wrap.classList.remove('hidden');
    document.getElementById('scanStatusText').textContent = statusText || 'Reading bill...';
    document.getElementById('scanProgressPct').textContent = `${Math.round(pct * 100)}%`;
    document.getElementById('scanProgressFill').style.width = `${Math.round(pct * 100)}%`;
  }

  async function processBillImage(dataUrl) {
    showCapturedPreview(dataUrl);
    setScanProgress(true, 'Enhancing bill photo...', 0.1);
    try {
      const { parsed, thumbnail } = await window.SalliOCR.runOCR(dataUrl, ({ status, progress }) => {
        setScanProgress(true, status, progress);
      });
      setScanProgress(false);
      applyParsedToScanDraft(parsed, thumbnail);
    } catch (err) {
      setScanProgress(false);
      const thumb = await window.SalliOCR.createThumbnail(dataUrl);
      const draft = state.drafts.scan;
      draft.receiptThumb = thumb;
      draft.ocrStatus = {
        level: 'warn',
        message: 'Could not run automatic OCR right now.',
        sub: (err && err.message) || 'You can still enter items & amounts manually below.',
        uncertainFields: ['amount'],
        rawText: '',
        candidates: []
      };
      renderExpenseForm('scan');
      showToast('Enter bill details manually below');
    }
  }

  function applyParsedToScanDraft(parsed, thumbnail) {
    const draft = state.drafts.scan;
    const autofilled = [];
    const uncertain = [];

    draft.receiptThumb = thumbnail;
    draft.date = parsed.date || formatDateDMY(new Date());
    if (parsed.dateConfidence === 'high') autofilled.push('date');

    draft.time = parsed.time || '';
    if (parsed.time) autofilled.push('time');

    draft.merchant = parsed.merchant || '';
    if (parsed.merchant) {
      autofilled.push('merchant');
      if (parsed.merchantConfidence === 'low') uncertain.push('merchant');
    } else {
      uncertain.push('merchant');
    }

    draft.items = (parsed.items || []).map((it) => ({
      name: it.name,
      qty: it.qty || 1,
      unitPrice: it.unitPrice
    }));

    if (parsed.amount !== null && Number.isFinite(parsed.amount)) {
      draft.amount = String(parsed.amount);
      autofilled.push('amount');
      if (parsed.amountConfidence === 'low') uncertain.push('amount');
    } else if (parsed.itemsSum > 0) {
      draft.amount = String(parsed.itemsSum);
      autofilled.push('amount');
    } else {
      draft.amount = '';
      uncertain.push('amount');
    }

    draft.description = parsed.description || parsed.merchant || '';
    if (draft.description) autofilled.push('description');

    if (state.settings.autoDetectCategory && parsed.category) {
      // Ensure category exists in user's list
      if (state.categories.some((c) => c.name === parsed.category)) {
        draft.category = parsed.category;
        autofilled.push('category');
      }
    }

    draft.autofilledFields = autofilled;
    const isGood = parsed.amount !== null && parsed.amountConfidence !== 'low';
    draft.ocrStatus = {
      level: isGood ? 'success' : 'warn',
      message: isGood
        ? `Bill scanned! Auto-filled ${draft.merchant || 'receipt'} (${formatLKR(draft.amount)})${draft.items.length ? ` · ${draft.items.length} items` : ''}.`
        : t('ocr_warn_total'),
      sub: isGood
        ? 'Select/confirm category below, edit items if needed, and tap Save Expense.'
        : 'OCR suggestions only. Tap a detected number or type the total manually.',
      rawText: parsed.rawText,
      candidates: parsed.candidateAmounts || [],
      uncertainFields: uncertain
    };

    renderExpenseForm('scan');
    // Smoothly scroll to the auto-filled Screenshot-2 form!
    const host = document.getElementById('scanFormHost');
    if (host) host.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast(isGood ? 'Bill auto-filled successfully!' : 'Please verify highlighted fields');
  }

  function runDemoBill(key) {
    stopCamera();
    const { dataUrl, parsed } = window.SalliOCR.generateDemoReceipt(key);
    showCapturedPreview(dataUrl);
    setScanProgress(true, 'Reading sample Sri Lankan bill...', 0.55);
    setTimeout(() => {
      setScanProgress(true, 'Calculating items & total...', 0.95);
      setTimeout(() => {
        setScanProgress(false);
        applyParsedToScanDraft(parsed, dataUrl);
      }, 180);
    }, 280);
  }

  // ==================== HISTORY VIEW ====================
  function renderHistory() {
    const filterHost = document.getElementById('historyFilterPills');
    const cats = ['All', ...state.categories.map((c) => c.name)];
    filterHost.innerHTML = cats
      .map((name) => `<button type="button" class="filter-pill ${state.historyFilter === name ? 'active' : ''}" data-filter="${escapeHtml(name)}">${escapeHtml(name === 'All' ? 'All' : getCategoryObj(name).emoji + ' ' + name)}</button>`)
      .join('');
    filterHost.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.historyFilter = pill.dataset.filter;
        renderHistory();
      });
    });

    const q = state.historyQuery.trim().toLowerCase();
    const filtered = state.expenses
      .filter((tx) => {
        if (state.historyFilter !== 'All' && tx.category !== state.historyFilter) return false;
        if (q) {
          const hay = [tx.merchant, tx.description, tx.category, tx.notes, ...(tx.items || []).map((i) => i.name)].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.dateIso || '').localeCompare(a.dateIso || '') || (b.createdAt || 0) - (a.createdAt || 0));

    const totalSum = filtered.reduce((s, tx) => s + (Number(tx.amount) || 0), 0);
    document.getElementById('historySummary').textContent = `${filtered.length} bill${filtered.length === 1 ? '' : 's'} · ${formatLKR(totalSum)}`;

    const host = document.getElementById('historyListWrap');
    if (filtered.length === 0) {
      host.innerHTML = `<div class="card"><div class="empty-state"><div class="empty-state-icon">🔍</div><p>No matching expenses found.</p></div></div>`;
      return;
    }

    const groups = {};
    filtered.forEach((tx) => {
      const k = tx.dateIso || formatDateISO(new Date());
      if (!groups[k]) groups[k] = [];
      groups[k].push(tx);
    });

    host.innerHTML = Object.entries(groups)
      .map(([iso, list]) => {
        const daySum = list.reduce((s, tx) => s + (Number(tx.amount) || 0), 0);
        return `
          <div class="date-group-header">
            <span>${isoToDmy(iso)}</span>
            <span>${formatLKR(daySum)}</span>
          </div>
          <div class="card" style="padding:12px 14px;margin-bottom:10px;">
            <div class="tx-list">${list.map(renderTxRow).join('')}</div>
          </div>
        `;
      })
      .join('');
    attachTxRowClicks(host);
  }

  // ==================== REPORTS VIEW ====================
  function renderReports() {
    const y = state.reportMonth.getFullYear();
    const m = state.reportMonth.getMonth();
    document.getElementById('reportMonthLabel').textContent = state.reportMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const list = state.expenses.filter((tx) => {
      const [ty, tm] = (tx.dateIso || '').split('-').map(Number);
      return ty === y && tm - 1 === m;
    });

    const total = list.reduce((s, tx) => s + (Number(tx.amount) || 0), 0);
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const now = new Date();
    const elapsedDays = y === now.getFullYear() && m === now.getMonth() ? Math.max(1, now.getDate()) : daysInMonth;
    const avgDaily = total / elapsedDays;

    document.getElementById('reportTotal').textContent = formatLKR(total);
    document.getElementById('reportAvg').textContent = formatLKR(Math.round(avgDaily));
    document.getElementById('reportTxCount').textContent = `${list.length} bill${list.length === 1 ? '' : 's'}`;

    // Donut chart
    const catMap = {};
    list.forEach((tx) => { catMap[tx.category] = (catMap[tx.category] || 0) + (Number(tx.amount) || 0); });
    const entries = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
    const donutHost = document.getElementById('reportDonutWrap');

    if (entries.length === 0) {
      donutHost.innerHTML = `<div class="empty-state" style="padding:14px 0;"><p style="margin:0;">No spending data for this month.</p></div>`;
    } else {
      const r = 46;
      const circ = 2 * Math.PI * r;
      let offset = 0;
      const slices = entries
        .map(([name, val]) => {
          const cat = getCategoryObj(name);
          const frac = val / total;
          const dash = Math.max(2, frac * circ);
          const svg = `<circle cx="63" cy="63" r="${r}" fill="none" stroke="${cat.color}" stroke-width="18" stroke-dasharray="${dash} ${circ}" stroke-dashoffset="${-offset}" transform="rotate(-90 63 63)" />`;
          offset += dash;
          return svg;
        })
        .join('');

      const legend = entries
        .slice(0, 6)
        .map(([name, val]) => {
          const cat = getCategoryObj(name);
          const pct = Math.round((val / total) * 100);
          return `
            <div class="legend-item">
              <div class="legend-left">
                <span class="legend-dot" style="background:${cat.color}"></span>
                <span class="legend-name">${escapeHtml(name)}</span>
              </div>
              <span class="legend-pct">${pct}%</span>
            </div>
          `;
        })
        .join('');

      donutHost.innerHTML = `
        <div class="donut-wrap">
          <svg viewBox="0 0 126 126" class="donut-svg">
            <circle cx="63" cy="63" r="${r}" fill="none" stroke="#EDF3F0" stroke-width="18" />
            ${slices}
            <text x="63" y="60" text-anchor="middle" font-size="11" fill="#667B7B" font-weight="600">Total</text>
            <text x="63" y="75" text-anchor="middle" font-size="11.5" fill="#102627" font-weight="800">${Math.round(total).toLocaleString('en-US')}</text>
          </svg>
          <div class="donut-legend">${legend}</div>
        </div>
      `;
    }

    // 6-month trend
    const monthsData = [];
    for (let i = 5; i >= 0; i--) {
      const dm = new Date(y, m - i, 1);
      const sum = state.expenses
        .filter((tx) => {
          const [ty, tm] = (tx.dateIso || '').split('-').map(Number);
          return ty === dm.getFullYear() && tm - 1 === dm.getMonth();
        })
        .reduce((s, tx) => s + (Number(tx.amount) || 0), 0);
      monthsData.push({
        label: dm.toLocaleDateString('en-US', { month: 'short' }),
        sum,
        current: i === 0
      });
    }
    const maxM = Math.max(...monthsData.map((x) => x.sum), 1);
    document.getElementById('reportSixMonthChart').innerHTML = monthsData
      .map((md) => {
        const hPct = md.sum > 0 ? Math.max(12, Math.round((md.sum / maxM) * 78)) : 6;
        const shortVal = md.sum >= 1000 ? `${(md.sum / 1000).toFixed(1)}k` : md.sum > 0 ? Math.round(md.sum) : '';
        return `
          <div class="mini-bar-col ${md.current ? 'current' : ''}">
            <span class="mini-bar-val">${shortVal}</span>
            <div class="mini-bar-pill" style="height:${hPct}%"></div>
            <span class="mini-bar-lbl">${md.label}</span>
          </div>
        `;
      })
      .join('');

    // Top shops
    const shopMap = {};
    list.forEach((tx) => {
      const key = tx.merchant || tx.description || 'Unknown';
      shopMap[key] = (shopMap[key] || 0) + (Number(tx.amount) || 0);
    });
    const topShops = Object.entries(shopMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const shopsHost = document.getElementById('reportTopShops');
    if (topShops.length === 0) {
      shopsHost.innerHTML = `<p class="ocr-note" style="margin:0;">No shops recorded this month.</p>`;
    } else {
      const maxS = topShops[0][1];
      shopsHost.innerHTML = topShops
        .map(([name, val]) => `
          <div>
            <div class="cat-row-top">
              <span class="cat-row-name">${escapeHtml(name)}</span>
              <span class="cat-row-amount">${formatLKR(val)}</span>
            </div>
            <div class="cat-track"><div class="cat-fill" style="width:${Math.max(6, Math.round((val / maxS) * 100))}%"></div></div>
          </div>
        `)
        .join('');
    }
  }

  function exportCsv() {
    const header = ['Date', 'Time', 'Merchant', 'Description', 'Category', 'Amount (LKR)', 'Payment Method', 'Items Count', 'Notes'];
    const rows = state.expenses.map((tx) => [
      csvCell(isoToDmy(tx.dateIso)),
      csvCell(tx.time || ''),
      csvCell(tx.merchant || ''),
      csvCell(tx.description || ''),
      csvCell(tx.category || ''),
      csvCell(Number(tx.amount) || 0),
      csvCell(tx.paymentMethod || ''),
      csvCell((tx.items || []).length),
      csvCell(tx.notes || '')
    ]);
    const csv = [header.map(csvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadBlob(csv, `sallitrack-lk-${formatDateISO(new Date())}.csv`, 'text/csv;charset=utf-8');
    showToast('CSV report downloaded!');
  }

  function downloadBlob(content, filename, mime) {
    const safeName = safeFilename(filename, 'sallitrack-export.txt');
    if (window.AndroidBridge && typeof window.AndroidBridge.saveFile === 'function') {
      try {
        window.AndroidBridge.saveFile(String(content), safeName, String(mime || 'text/plain'));
        return;
      } catch (e) {}
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ==================== SETTINGS VIEW ====================
  function renderSettings() {
    document.getElementById('settingBudget').value = state.settings.monthlyBudget || '';
    document.getElementById('settingAutoSync').checked = Boolean(state.settings.autoSyncItems);
    document.getElementById('settingAutoCat').checked = Boolean(state.settings.autoDetectCategory);

    const hasPin = Boolean(state.settings.pinHash && state.settings.pinSalt);
    const pinLbl = document.getElementById('pinStatusLabel');
    const pinSub = document.getElementById('pinStatusSub');
    const pinBtn = document.getElementById('btnManagePin');
    const pinRow = document.getElementById('pinActionRow');
    if (pinLbl && pinSub && pinBtn && pinRow) {
      pinLbl.textContent = hasPin ? 'PIN Lock: On 🔒' : 'PIN Lock: Off';
      pinSub.textContent = hasPin ? 'App protected with salted SHA-256 PIN' : 'Tap to set a 4–6 digit PIN';
      pinBtn.textContent = hasPin ? 'Change PIN' : 'Set PIN';
      pinRow.classList.toggle('hidden', !hasPin);
    }

    const catHost = document.getElementById('customCatList');
    catHost.innerHTML = state.categories
      .map((c, idx) => {
        const isDefault = DEFAULT_CATEGORIES.some((d) => d.name === c.name);
        return `
          <span class="custom-cat-tag">
            <span>${escapeHtml(c.emoji)} ${escapeHtml(c.name)}</span>
            ${!isDefault ? `<button type="button" data-rm-cat="${idx}" aria-label="Delete ${escapeHtml(c.name)}">×</button>` : ''}
          </span>
        `;
      })
      .join('');
    catHost.querySelectorAll('[data-rm-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.categories.splice(Number(btn.dataset.rmCat), 1);
        saveCategories();
        renderSettings();
        showToast('Category removed');
      });
    });
  }

  // ==================== MODALS ====================
  function openModal(title, html) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('appModal').classList.add('open');
  }

  function closeModal() {
    document.getElementById('appModal').classList.remove('open');
  }

  function openReceiptZoomModal(dataUrl) {
    const safeUrl = sanitizeImageDataUrl(dataUrl);
    if (!safeUrl) {
      showToast('Invalid receipt image');
      return;
    }
    openModal('Scanned Bill Photo', `<img src="${safeUrl}" alt="Scanned receipt" class="modal-receipt-img" />`);
  }

  function openExpenseModal(id) {
    const tx = state.expenses.find((x) => x.id === id);
    if (!tx) return;
    const cat = getCategoryObj(tx.category);
    const itemsHtml =
      tx.items && tx.items.length > 0
        ? `
          <div style="margin-top:14px;padding:12px;border-radius:14px;background:var(--surface-subtle);border:1px solid var(--border);">
            <div style="font-size:12px;font-weight:800;margin-bottom:8px;">Bill items (${tx.items.length})</div>
            ${tx.items
              .map(
                (it) => `
                <div style="display:flex;justify-content:space-between;font-size:13px;padding:4px 0;border-bottom:1px dashed #E2EAE6;">
                  <span>${escapeHtml(it.name)} × ${escapeHtml(it.qty)}</span>
                  <strong>${formatLKR((it.qty || 1) * (it.unitPrice || 0))}</strong>
                </div>
              `
              )
              .join('')}
          </div>
        `
        : '';

    const safeReceipt = sanitizeImageDataUrl(tx.receiptThumb);
    const receiptHtml = safeReceipt
      ? `<div style="margin-top:14px;"><img src="${safeReceipt}" alt="Receipt" class="modal-receipt-img" style="max-height:240px;" /></div>`
      : '';

    openModal(
      `${cat.emoji} ${tx.category}`,
      `
        <div style="text-align:center;padding:8px 0 14px;">
          <div style="font-size:30px;font-weight:800;color:var(--text-main);">${formatLKR(tx.amount)}</div>
          <div style="font-size:14.5px;font-weight:700;margin-top:4px;">${escapeHtml(tx.merchant || tx.description)}</div>
          <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px;">${isoToDmy(tx.dateIso)}${tx.time ? ' · ' + escapeHtml(tx.time) : ''} · ${escapeHtml(tx.paymentMethod || 'Cash')}</div>
        </div>
        ${tx.description ? `<p style="font-size:13px;color:var(--text-secondary);margin:0;">${escapeHtml(tx.description)}</p>` : ''}
        ${tx.notes ? `<p style="font-size:12.5px;color:var(--text-muted);margin:6px 0 0;">Note: ${escapeHtml(tx.notes)}</p>` : ''}
        ${itemsHtml}
        ${receiptHtml}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px;">
          <button type="button" class="btn btn-mint" id="modalEditTx">Edit</button>
          <button type="button" class="btn btn-danger" id="modalDeleteTx">Delete</button>
        </div>
      `
    );

    document.getElementById('modalEditTx').addEventListener('click', () => {
      closeModal();
      state.editingId = tx.id;
      state.drafts.add = {
        amount: String(tx.amount),
        description: tx.description || '',
        merchant: tx.merchant || '',
        date: isoToDmy(tx.dateIso),
        time: tx.time || '',
        category: tx.category || 'Other',
        paymentMethod: tx.paymentMethod || 'Cash',
        notes: tx.notes || '',
        items: (tx.items || []).map((i) => ({ ...i })),
        autoSync: false,
        receiptThumb: tx.receiptThumb || null,
        ocrStatus: null,
        autofilledFields: []
      };
      document.getElementById('addPageTitle').textContent = 'Edit Expense';
      switchView('add', { keepEdit: true });
    });

    document.getElementById('modalDeleteTx').addEventListener('click', () => {
      state.expenses = state.expenses.filter((x) => x.id !== tx.id);
      saveExpenses();
      closeModal();
      showToast('Expense deleted');
      if (state.view === 'home') renderHome();
      if (state.view === 'history') renderHistory();
      if (state.view === 'reports') renderReports();
    });
  }

  // ==================== WIRE UP EVENTS ====================
  function bindGlobalEvents() {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.getElementById('btnHomeScan').addEventListener('click', () => switchView('scan'));
    document.getElementById('btnHomeAdd').addEventListener('click', () => switchView('add'));
    document.getElementById('btnHeroReports').addEventListener('click', () => switchView('reports'));
    document.getElementById('btnCatReports').addEventListener('click', () => switchView('reports'));
    document.getElementById('btnSeeAllHistory').addEventListener('click', () => switchView('history'));
    document.getElementById('btnQuickScanFromAdd').addEventListener('click', () => switchView('scan'));

    // Scan controls
    document.getElementById('btnOpenCamera').addEventListener('click', openCamera);
    document.getElementById('btnCaptureFrame').addEventListener('click', captureCameraFrame);
    document.getElementById('btnStopCamera').addEventListener('click', stopCamera);
    document.getElementById('btnUploadBill').addEventListener('click', () => document.getElementById('receiptGalleryInput').click());

    const handleFile = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => processBillImage(reader.result);
      reader.readAsDataURL(file);
      e.target.value = '';
    };
    document.getElementById('receiptFileInput').addEventListener('change', handleFile);
    document.getElementById('receiptGalleryInput').addEventListener('change', handleFile);

    document.querySelectorAll('[data-demo]').forEach((btn) => {
      btn.addEventListener('click', () => runDemoBill(btn.dataset.demo));
    });

    // History search
    document.getElementById('historySearch').addEventListener('input', (e) => {
      state.historyQuery = e.target.value;
      renderHistory();
    });

    // Reports month switcher & export
    document.getElementById('btnPrevMonth').addEventListener('click', () => {
      state.reportMonth = new Date(state.reportMonth.getFullYear(), state.reportMonth.getMonth() - 1, 1);
      renderReports();
    });
    document.getElementById('btnNextMonth').addEventListener('click', () => {
      state.reportMonth = new Date(state.reportMonth.getFullYear(), state.reportMonth.getMonth() + 1, 1);
      renderReports();
    });
    document.getElementById('btnExportCsv').addEventListener('click', exportCsv);

    // Settings
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.lang = btn.dataset.lang;
        saveSettings();
        applyI18n();
        if (state.view === 'home') renderHome();
        if (state.view === 'scan') renderExpenseForm('scan');
        if (state.view === 'add') renderExpenseForm('add');
      });
    });

    document.getElementById('settingBudget').addEventListener('change', (e) => {
      state.settings.monthlyBudget = Math.max(0, parseFloat(e.target.value) || 0);
      saveSettings();
      showToast('Monthly budget saved');
    });

    document.getElementById('settingAutoSync').addEventListener('change', (e) => {
      state.settings.autoSyncItems = e.target.checked;
      saveSettings();
    });

    document.getElementById('settingAutoCat').addEventListener('change', (e) => {
      state.settings.autoDetectCategory = e.target.checked;
      saveSettings();
    });

    document.getElementById('btnAddCategory').addEventListener('click', () => {
      const emoji = sanitizeString(document.getElementById('newCatEmoji').value || '🏷️', 6) || '🏷️';
      const name = sanitizeString(document.getElementById('newCatName').value || '', 40);
      if (!name) return showToast('Enter a category name');
      if (state.categories.length >= MAX_CATEGORIES) return showToast('Maximum category limit reached');
      if (state.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
        return showToast('Category already exists');
      }
      state.categories.push({ name, emoji, color: '#0D7A72' });
      document.getElementById('newCatName').value = '';
      saveCategories();
      renderSettings();
      showToast(`Added "${name}" category`);
    });

    // Security & PIN Lock controls
    const lockOverlay = document.getElementById('appLockOverlay');
    const lockPinInput = document.getElementById('lockPinInput');
    const lockErrorMsg = document.getElementById('lockErrorMsg');

    function showLockScreen() {
      if (!state.settings.pinHash || !state.settings.pinSalt) return;
      lockPinInput.value = '';
      lockErrorMsg.classList.add('hidden');
      lockOverlay.classList.remove('hidden');
      setTimeout(() => lockPinInput.focus(), 100);
    }

    async function attemptUnlock() {
      const now = Date.now();
      if (now < pinLockoutUntil) {
        const secs = Math.ceil((pinLockoutUntil - now) / 1000);
        lockErrorMsg.textContent = `Too many attempts. Wait ${secs}s.`;
        lockErrorMsg.classList.remove('hidden');
        return;
      }
      const entered = (lockPinInput.value || '').trim();
      if (!/^\d{4,6}$/.test(entered)) {
        lockErrorMsg.textContent = 'Enter a 4–6 digit PIN.';
        lockErrorMsg.classList.remove('hidden');
        return;
      }
      try {
        const candidateHash = await hashPin(entered, state.settings.pinSalt);
        if (safeEqualHex(candidateHash, state.settings.pinHash)) {
          pinFailedAttempts = 0;
          pinLockoutUntil = 0;
          lockPinInput.value = '';
          lockErrorMsg.classList.add('hidden');
          lockOverlay.classList.add('hidden');
          showToast('Unlocked!');
        } else {
          pinFailedAttempts += 1;
          lockPinInput.value = '';
          if (pinFailedAttempts >= MAX_PIN_ATTEMPTS) {
            pinLockoutUntil = Date.now() + PIN_LOCKOUT_MS;
            pinFailedAttempts = 0;
            lockErrorMsg.textContent = 'Locked for 30 seconds due to failed attempts.';
          } else {
            lockErrorMsg.textContent = `Wrong PIN (${MAX_PIN_ATTEMPTS - pinFailedAttempts} tries left).`;
          }
          lockErrorMsg.classList.remove('hidden');
        }
      } catch (err) {
        lockErrorMsg.textContent = 'Secure unlock unavailable in this context.';
        lockErrorMsg.classList.remove('hidden');
      }
    }

    document.getElementById('btnUnlockApp').addEventListener('click', attemptUnlock);
    lockPinInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') attemptUnlock();
    });

    document.getElementById('btnManagePin').addEventListener('click', () => {
      const hasPin = Boolean(state.settings.pinHash && state.settings.pinSalt);
      openModal(
        hasPin ? 'Change App Lock PIN' : 'Set App Lock PIN',
        `
          <p class="ocr-note" style="margin:0 0 12px;">Your PIN is hashed with a random salt (SHA-256) and never stored in plain text.</p>
          ${hasPin ? '<div class="field"><label class="field-label" for="pinOldInput">Current PIN</label><input id="pinOldInput" class="input" type="password" inputmode="numeric" maxlength="6" placeholder="Current PIN" /></div>' : ''}
          <div class="field"><label class="field-label" for="pinNewInput">New PIN (4–6 digits)</label><input id="pinNewInput" class="input" type="password" inputmode="numeric" maxlength="6" placeholder="e.g. 2580" /></div>
          <div class="field"><label class="field-label" for="pinConfirmInput">Confirm PIN</label><input id="pinConfirmInput" class="input" type="password" inputmode="numeric" maxlength="6" placeholder="Repeat PIN" /></div>
          <p id="pinModalErr" class="ocr-inline-warn hidden"></p>
          <button type="button" class="btn btn-primary btn-block mt-14" id="btnSavePin">Save PIN Lock</button>
        `
      );
      document.getElementById('btnSavePin').addEventListener('click', async () => {
        const errEl = document.getElementById('pinModalErr');
        const np = (document.getElementById('pinNewInput').value || '').trim();
        const cp = (document.getElementById('pinConfirmInput').value || '').trim();
        if (hasPin) {
          const op = (document.getElementById('pinOldInput').value || '').trim();
          const oldHash = await hashPin(op, state.settings.pinSalt);
          if (!safeEqualHex(oldHash, state.settings.pinHash)) {
            errEl.textContent = 'Current PIN is incorrect.';
            errEl.classList.remove('hidden');
            return;
          }
        }
        if (!/^\d{4,6}$/.test(np)) {
          errEl.textContent = 'PIN must be 4 to 6 digits.';
          errEl.classList.remove('hidden');
          return;
        }
        if (np !== cp) {
          errEl.textContent = 'PIN entries do not match.';
          errEl.classList.remove('hidden');
          return;
        }
        try {
          const salt = generateSaltHex();
          const hash = await hashPin(np, salt);
          state.settings.pinSalt = salt;
          state.settings.pinHash = hash;
          saveSettings();
          closeModal();
          renderSettings();
          showToast('PIN Lock enabled!');
        } catch (err) {
          errEl.textContent = 'HTTPS or secure browser context required for PIN lock.';
          errEl.classList.remove('hidden');
        }
      });
    });

    document.getElementById('btnLockNow').addEventListener('click', showLockScreen);

    document.getElementById('btnRemovePin').addEventListener('click', () => {
      openModal(
        'Remove PIN Lock',
        `
          <p class="ocr-note" style="margin:0 0 12px;">Enter your current PIN to disable App Lock.</p>
          <div class="field"><input id="pinRemoveInput" class="input" type="password" inputmode="numeric" maxlength="6" placeholder="Current PIN" /></div>
          <p id="pinRemoveErr" class="ocr-inline-warn hidden"></p>
          <button type="button" class="btn btn-danger btn-block mt-14" id="btnConfirmRemovePin">Disable PIN Lock</button>
        `
      );
      document.getElementById('btnConfirmRemovePin').addEventListener('click', async () => {
        const op = (document.getElementById('pinRemoveInput').value || '').trim();
        const errEl = document.getElementById('pinRemoveErr');
        const oldHash = await hashPin(op, state.settings.pinSalt);
        if (!safeEqualHex(oldHash, state.settings.pinHash)) {
          errEl.textContent = 'Incorrect PIN.';
          errEl.classList.remove('hidden');
          return;
        }
        state.settings.pinHash = '';
        state.settings.pinSalt = '';
        saveSettings();
        closeModal();
        renderSettings();
        showToast('PIN Lock removed');
      });
    });

    // JSON Export (never export PIN hash/salt!)
    document.getElementById('btnExportJson').addEventListener('click', () => {
      const safeSettings = {
        lang: state.settings.lang,
        monthlyBudget: state.settings.monthlyBudget,
        autoSyncItems: state.settings.autoSyncItems,
        autoDetectCategory: state.settings.autoDetectCategory
      };
      const payload = JSON.stringify({
        schemaVersion: 2,
        exportedAt: new Date().toISOString(),
        expenses: state.expenses,
        categories: state.categories,
        settings: safeSettings
      }, null, 2);
      downloadBlob(payload, `sallitrack-lk-backup-${formatDateISO(new Date())}.json`, 'application/json');
      showToast('JSON backup downloaded!');
    });

    document.getElementById('btnImportJson').addEventListener('click', () => document.getElementById('importJsonInput').click());
    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > MAX_BACKUP_BYTES) {
        showToast('Backup file too large (max 5 MB)');
        e.target.value = '';
        return;
      }
      const r = new FileReader();
      r.onload = () => {
        try {
          const parsed = JSON.parse(String(r.result || ''));
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Invalid structure');
          }
          const nextExpenses = Array.isArray(parsed.expenses)
            ? parsed.expenses.slice(0, MAX_EXPENSES).map(sanitizeExpense).filter(Boolean)
            : null;
          const nextCats = Array.isArray(parsed.categories)
            ? parsed.categories.slice(0, MAX_CATEGORIES).map(sanitizeCategory).filter(Boolean)
            : null;
          if (!nextExpenses && !nextCats && !parsed.settings) {
            throw new Error('Empty backup');
          }
          if (!confirm('Restore this backup? Current data will be replaced.')) return;
          if (nextExpenses) state.expenses = nextExpenses;
          if (nextCats && nextCats.length > 0) state.categories = nextCats;
          if (parsed.settings && typeof parsed.settings === 'object') {
            const clean = sanitizeSettings(parsed.settings);
            // Always preserve the device's existing local PIN lock
            state.settings.lang = clean.lang;
            state.settings.monthlyBudget = clean.monthlyBudget;
            state.settings.autoSyncItems = clean.autoSyncItems;
            state.settings.autoDetectCategory = clean.autoDetectCategory;
          }
          saveExpenses(); saveCategories(); saveSettings();
          applyI18n(); renderSettings(); renderHome();
          showToast(`Backup restored (${state.expenses.length} bills)!`);
        } catch (err) {
          showToast('Invalid or unsafe backup file');
        }
      };
      r.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btnSeedSamples').addEventListener('click', () => {
      state.expenses = buildSampleExpenses();
      saveExpenses();
      showToast('Sample Sri Lankan expenses loaded!');
      switchView('home');
    });

    document.getElementById('btnClearData').addEventListener('click', () => {
      if (!confirm('Delete all saved expenses? This cannot be undone.')) return;
      state.expenses = [];
      saveExpenses();
      showToast('All expenses cleared');
      switchView('home');
    });

    // Modal close
    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    document.getElementById('appModal').addEventListener('click', (e) => {
      if (e.target.id === 'appModal') closeModal();
    });

    // Re-lock when returning to app after leaving background (if PIN enabled)
    let hiddenAt = 0;
    document.addEventListener('visibilitychange', () => {
      if (!state.settings.pinHash || !state.settings.pinSalt) return;
      if (document.hidden) {
        hiddenAt = Date.now();
      } else if (hiddenAt && Date.now() - hiddenAt > 60000) {
        showLockScreen();
      }
    });

    // Show lock screen immediately on startup if PIN is enabled
    if (state.settings.pinHash && state.settings.pinSalt) {
      showLockScreen();
    }
  }

  // Register Service Worker if served over http(s)
  function registerSW() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  // Init
  loadState();
  updateHeaderDate();
  applyI18n();
  bindGlobalEvents();
  renderHome();
  renderExpenseForm('scan');
  renderExpenseForm('add');
  registerSW();
})();
