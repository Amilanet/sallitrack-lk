/**
 * SalliTrack LK — Receipt OCR Engine & Sri Lankan Bill Parser
 * Uses Tesseract.js (when scanning real camera/uploaded photos) + smart canvas preprocessing.
 */
(function (global) {
  'use strict';

  const KNOWN_MERCHANTS = [
    { match: /keells/i, name: 'Keells Super', category: 'Groceries' },
    { match: /cargills|food\s*city/i, name: 'Cargills Food City', category: 'Groceries' },
    { match: /arpico/i, name: 'Arpico Supercentre', category: 'Groceries' },
    { match: /glomark/i, name: 'Glomark', category: 'Groceries' },
    { match: /laugfs|laughs/i, name: 'Laugfs Super', category: 'Groceries' },
    { match: /\bspar\b/i, name: 'SPAR Supermarket', category: 'Groceries' },
    { match: /sathosa/i, name: 'Lanka Sathosa', category: 'Groceries' },
    { match: /perera\s*&\s*sons|perera\s+and\s+sons|\bp\s*&\s*s\b/i, name: 'Perera & Sons', category: 'Food & Dining' },
    { match: /\bthe\s+fab\b|\bfab\s+foods\b/i, name: 'The Fab', category: 'Food & Dining' },
    { match: /pizza\s*hut/i, name: 'Pizza Hut', category: 'Food & Dining' },
    { match: /domino/i, name: "Domino's Pizza", category: 'Food & Dining' },
    { match: /\bkfc\b/i, name: 'KFC Sri Lanka', category: 'Food & Dining' },
    { match: /mcdonald/i, name: "McDonald's", category: 'Food & Dining' },
    { match: /burger\s*king/i, name: 'Burger King', category: 'Food & Dining' },
    { match: /barista/i, name: 'Barista', category: 'Food & Dining' },
    { match: /dinemore/i, name: 'Dinemore', category: 'Food & Dining' },
    { match: /lanka\s*ioc|\bioc\b/i, name: 'Lanka IOC', category: 'Fuel' },
    { match: /ceypetco|cpc\s+filling/i, name: 'Ceypetco Fuel Station', category: 'Fuel' },
    { match: /sarasavi/i, name: 'Sarasavi Bookshop', category: 'Education' },
    { match: /md\s*gunasena|gunasena/i, name: 'M.D. Gunasena', category: 'Education' },
    { match: /makeen/i, name: 'Makeen Books', category: 'Education' },
    { match: /union\s*chemists/i, name: 'Union Chemists', category: 'Health' },
    { match: /healthguard/i, name: 'Healthguard Pharmacy', category: 'Health' },
    { match: /osu\s*sala|spc/i, name: 'Rajya Osu Sala', category: 'Health' },
    { match: /asiri|nawaloka|durden|lanka\s*hospital/i, name: 'Hospital / Medical', category: 'Health' },
    { match: /\bodel\b/i, name: 'Odel', category: 'Shopping' },
    { match: /nolimit/i, name: 'Nolimit', category: 'Shopping' },
    { match: /cool\s*planet/i, name: 'Cool Planet', category: 'Shopping' },
    { match: /fashion\s*bug/i, name: 'Fashion Bug', category: 'Shopping' },
    { match: /singer|abans|softlogic/i, name: 'Electronics Store', category: 'Shopping' },
    { match: /dialog/i, name: 'Dialog Axiata', category: 'Bills & Utilities' },
    { match: /mobitel|\bslt\b/i, name: 'SLT-Mobitel', category: 'Bills & Utilities' },
    { match: /ceylon\s*electricity|\bceb\b|leco/i, name: 'Electricity Bill', category: 'Bills & Utilities' },
    { match: /water\s*board|nwsdb/i, name: 'Water Board', category: 'Bills & Utilities' },
    { match: /pickme|uber/i, name: 'Ride / Transport', category: 'Transport' }
  ];

  const CATEGORY_KEYWORDS = [
    { category: 'Groceries', regex: /supermarket|grocer|food\s*city|keells|arpico|sathosa|rice|milk|anchor|sugar|bread|dhal|egg|onion|veg|tea|biscuit|flour|soap/i },
    { category: 'Food & Dining', regex: /restaurant|cafe|bakery|hotel|kottu|rice\s*&\s*curry|biryani|pizza|burger|coffee|lunch|dinner|breakfast|juice|short\s*eats|roti|hopper|p\s*&\s*s/i },
    { category: 'Fuel', regex: /petrol|diesel|octane|fuel|litre|liter|pump|ceypetco|\bioc\b|filling\s*station|lankaioc/i },
    { category: 'Transport', regex: /pickme|uber|taxi|tuk|bus|train|ticket|highway|parking|toll/i },
    { category: 'Health', regex: /pharmacy|chemist|clinic|hospital|doctor|lab|tablet|syrup|panadol|medical|osu\s*sala/i },
    { category: 'Education', regex: /book\s*shop|bookshop|stationery|pen|notebook|tuition|class|school|paper|sarasavi|gunasena|exercise\s*book/i },
    { category: 'Bills & Utilities', regex: /electricity|water|internet|reload|broadband|bill\s*payment|dialog|mobitel|slt|ceb|leco|airtel|hutch|utility/i },
    { category: 'Shopping', regex: /fashion|shirt|trouser|shoe|dress|mall|garment|electronics|charger|watch|gift|odel|nolimit/i },
    { category: 'Entertainment', regex: /cinema|movie|scope|pvr|ticket|game|netflix|spotify|concert|park/i }
  ];

  const MERCHANT_SKIP_RE = /^(welcome|thank\s*you|thanks|tax\s*invoice|cash\s*receipt|sales\s*receipt|receipt|invoice|original|duplicate|copy|customer\s*copy|bill\s*no|inv\s*no|receipt\s*no|date|time|cashier|operator|terminal|pos|reg\s*no|vat\s*no|tin\s*no|tel|tp|t\/p|fax|phone|mob|mobile|hotline|web|www\.|http|email|no\.?\s*\d+|colombo|gampaha|kandy|galle|yakkala|nugegoda|dehiwala|maharagama|negombo|ja-ela|wattala|sri\s*lanka|open\s*daily|---+|===+|\*\*\*+)/i;

  const SUMMARY_LINE_RE = /\b(sub\s*total|subtotal|grand\s*total|net\s*total|bill\s*total|total\s*amount|total\s*due|amount\s*due|payable|total\s*payable|balance|change|cash\s*paid|cash\s*tendered|tendered|paid\s*amount|cash|card|visa|mastercard|master|amex|lankaqr|qr\s*pay|discount|savings|you\s*saved|loyalty|points|vat|tax|service\s*charge|rounding|round\s*off|net\s*amt|gross\s*amt|no\s*of\s*items|item\s*count|qty\s*total|total)\b/i;

  const EXCLUDE_TOTAL_RE = /\b(sub\s*total|subtotal|discount|savings|saved|change|balance|tendered|cash|visa|master|points|loyalty|vat|tax|service\s*charge|qty|items|no\s*of|card|paid)\b/i;

  function cleanNumber(str) {
    if (!str) return NaN;
    let s = String(str)
      .replace(/lkr|rs\.?|\/=/gi, '')
      .replace(/[^\d.,\-\s]/g, '')
      .trim()
      .replace(/\s+/g, '');

    if (!s) return NaN;
    // Handle comma as thousand separator vs decimal
    if (s.includes(',') && s.includes('.')) {
      if (s.lastIndexOf('.') > s.lastIndexOf(',')) {
        s = s.replace(/,/g, '');
      } else {
        s = s.replace(/\./g, '').replace(',', '.');
      }
    } else if (s.includes(',')) {
      const parts = s.split(',');
      if (parts[parts.length - 1].length === 2) {
        s = s.replace(',', '.');
      } else {
        s = s.replace(/,/g, '');
      }
    }
    const n = parseFloat(s);
    return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : NaN;
  }

  function extractAmountsFromLine(line) {
    const matches = line.match(/(?:rs\.?|lkr)?\s*\d{1,3}(?:[,\s]\d{3})*(?:\.\d{1,2})|\b\d{2,7}(?:\.\d{1,2})\b|\b\d{2,6}\s*\/=/gi) || [];
    const results = [];
    for (const raw of matches) {
      const v = cleanNumber(raw);
      if (Number.isFinite(v) && v >= 5 && v <= 5000000) {
        results.push(v);
      }
    }
    // Also fallback for integer totals on keyword lines
    if (results.length === 0) {
      const ints = line.match(/\b\d{2,7}\b/g) || [];
      for (const raw of ints) {
        // Skip phone numbers or years
        if (/^20\d{2}$/.test(raw) || raw.length >= 9) continue;
        const v = cleanNumber(raw);
        if (Number.isFinite(v) && v >= 10 && v <= 2000000) {
          results.push(v);
        }
      }
    }
    return results;
  }

  function detectMerchant(lines) {
    const fullText = lines.slice(0, 12).join('\n');
    for (const m of KNOWN_MERCHANTS) {
      if (m.match.test(fullText)) {
        return { value: m.name, confidence: 'high', autoCategory: m.category };
      }
    }

    const candidates = [];
    for (let i = 0; i < Math.min(lines.length, 8); i++) {
      let line = lines[i].trim();
      if (!line || line.length < 3 || line.length > 52) continue;
      // Remove leading status-bar junk or timestamps
      line = line
        .replace(/^\d{1,2}:\d{2}\s*/g, '')
        .replace(/\b(4G|LTE|5G|VoLTE|SalliTrack|LK|KB\/s|WiFi|Home|Scan|History|Reports|Settings)\b/gi, '')
        .replace(/^[A-Z]\s+(?=[A-Za-z])/g, '')
        .trim();
      if (!line || line.length < 3) continue;
      if (MERCHANT_SKIP_RE.test(line)) continue;
      if (/(0\d{2}[\s\-]?\d{7}|\+94|tel\s*:|tp\s*:|t\/p|fax)/i.test(line)) continue;
      if (/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/.test(line)) continue;
      // Skip lines dominated by digits/punctuation
      const alphaCount = (line.match(/[A-Za-z]/g) || []).length;
      if (alphaCount < 3 || alphaCount / line.length < 0.45) continue;
      if (SUMMARY_LINE_RE.test(line)) continue;
      // Skip obvious prices
      if (/\d+\.\d{2}\s*$/.test(line)) continue;

      const cleaned = line
        .replace(/[^A-Za-z0-9&'.,()\-\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (cleaned.length >= 3) {
        // Title case if all caps and long
        const nice = cleaned === cleaned.toUpperCase() && cleaned.length > 5
          ? cleaned.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase())
          : cleaned;
        candidates.push(nice);
      }
    }

    if (candidates.length > 0) {
      return { value: candidates[0], confidence: 'medium', autoCategory: null, candidates };
    }
    return { value: '', confidence: 'low', autoCategory: null, candidates: [] };
  }

  function detectDate(text) {
    // DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
    const dmy = text.match(/\b(0?[1-9]|[12]\d|3[01])[\/\-.](0?[1-9]|1[0-2])[\/\-.](20\d{2}|\d{2})\b/);
    if (dmy) {
      const dd = dmy[1].padStart(2, '0');
      const mm = dmy[2].padStart(2, '0');
      const yyyy = dmy[3].length === 2 ? '20' + dmy[3] : dmy[3];
      return { value: `${dd}/${mm}/${yyyy}`, iso: `${yyyy}-${mm}-${dd}`, confidence: 'high' };
    }

    // YYYY-MM-DD
    const ymd = text.match(/\b(20\d{2})[\/\-.](0?[1-9]|1[0-2])[\/\-.](0?[1-9]|[12]\d|3[01])\b/);
    if (ymd) {
      const yyyy = ymd[1];
      const mm = ymd[2].padStart(2, '0');
      const dd = ymd[3].padStart(2, '0');
      return { value: `${dd}/${mm}/${yyyy}`, iso: `${yyyy}-${mm}-${dd}`, confidence: 'high' };
    }

    // 26 Dec 2026
    const months = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
    const textDate = text.match(/\b(0?[1-9]|[12]\d|3[01])\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,]*(20\d{2})?\b/i);
    if (textDate) {
      const dd = textDate[1].padStart(2, '0');
      const mm = months[textDate[2].slice(0, 3).toLowerCase()];
      const yyyy = textDate[3] || String(new Date().getFullYear());
      return { value: `${dd}/${mm}/${yyyy}`, iso: `${yyyy}-${mm}-${dd}`, confidence: 'medium' };
    }

    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = String(now.getFullYear());
    return { value: `${dd}/${mm}/${yyyy}`, iso: `${yyyy}-${mm}-${dd}`, confidence: 'low' };
  }

  function detectTime(text) {
    const m = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)(?::\d{2})?\s*(am|pm)?\b/i);
    if (!m) return { value: '', confidence: 'low' };
    let hh = parseInt(m[1], 10);
    const min = m[2];
    const ap = (m[3] || '').toLowerCase();
    if (ap === 'pm' && hh < 12) hh += 12;
    if (ap === 'am' && hh === 12) hh = 0;
    return { value: `${String(hh).padStart(2, '0')}:${min}`, confidence: 'high' };
  }

  function parseLineItems(lines) {
    const items = [];
    for (const rawLine of lines) {
      const line = rawLine.replace(/\s+/g, ' ').trim();
      if (!line || line.length < 5) continue;
      if (SUMMARY_LINE_RE.test(line)) continue;
      if (MERCHANT_SKIP_RE.test(line)) continue;
      if (/(0\d{2}[\s\-]?\d{7}|tel|tp\b|invoice|date|time|receipt|vat|tax|address|road|street|no\.?\s*\d)/i.test(line)) continue;
      // Ignore header lines with date/time
      if (/\d{2}[\/\-]\d{2}[\/\-]\d{2,4}/.test(line)) continue;

      // Pattern 1: "Item Name   2   190.00   380.00" (qty + unit + lineTotal)
      let m = line.match(/^([A-Za-z][A-Za-z0-9\s&'.,/()\-]{1,38}?)\s+(\d{1,3}(?:\.\d+)?)\s+(?:x|\*|@)?\s*([\d,]+(?:\.\d{1,2})?)\s+([\d,]+\.\d{2})$/i);
      if (m) {
        const name = m[1].trim();
        const qty = parseFloat(m[2]);
        const unit = cleanNumber(m[3]);
        const total = cleanNumber(m[4]);
        if (name.length >= 2 && Number.isFinite(qty) && qty > 0 && qty <= 99 && Number.isFinite(unit)) {
          // Verify qty * unit roughly equals total (or trust unit)
          const unitPrice = Number.isFinite(total) && Math.abs(qty * unit - total) <= 2 ? unit : (Number.isFinite(total) ? Math.round((total / qty) * 100) / 100 : unit);
          items.push({ name: cleanItemName(name), qty, unitPrice });
          continue;
        }
      }

      // Pattern 2: "Item Name x2 380.00" or "Item Name 2 x 190.00"
      m = line.match(/^([A-Za-z][A-Za-z0-9\s&'.,/()\-]{1,38}?)\s+(\d{1,2})\s*[xX*]\s*([\d,]+(?:\.\d{1,2})?)$/);
      if (m) {
        const name = m[1].trim();
        const qty = parseFloat(m[2]);
        const unitPrice = cleanNumber(m[3]);
        if (name.length >= 2 && Number.isFinite(qty) && qty > 0 && Number.isFinite(unitPrice) && unitPrice >= 5) {
          items.push({ name: cleanItemName(name), qty, unitPrice });
          continue;
        }
      }

      // Pattern 3: "Item Name   1,120.00"
      m = line.match(/^([A-Za-z][A-Za-z0-9\s&'.,/()\-]{2,40}?)\s+(?:rs\.?|lkr)?\s*([\d,]{1,9}\.\d{2})$/i);
      if (m) {
        const name = m[1].trim();
        const price = cleanNumber(m[2]);
        const alpha = (name.match(/[A-Za-z]/g) || []).length;
        if (alpha >= 2 && Number.isFinite(price) && price >= 5 && price <= 250000) {
          items.push({ name: cleanItemName(name), qty: 1, unitPrice: price });
        }
      }
    }
    return items.slice(0, 30);
  }

  function cleanItemName(name) {
    const t = name.replace(/[\s\-_.:]+$/g, '').trim();
    if (t === t.toUpperCase() && t.length > 4) {
      return t.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());
    }
    return t;
  }

  function detectTotal(lines, itemsSum) {
    const scored = [];
    const candidateAmounts = new Set();

    lines.forEach((rawLine, idx) => {
      const line = rawLine.trim();
      if (!line) return;
      const amounts = extractAmountsFromLine(line);
      amounts.forEach((a) => candidateAmounts.add(a));
      if (amounts.length === 0) return;

      const lower = line.toLowerCase();
      let priority = 0;

      if (/(grand\s*total|net\s*total|bill\s*total|total\s*payable|amount\s*due|total\s*due|to\s*pay)/i.test(lower)) {
        priority = 100;
      } else if (/\btotal\b/i.test(lower) && !EXCLUDE_TOTAL_RE.test(lower)) {
        priority = 85;
      } else if (/(amount|net\s*amt|total\s*lkr|total\s*rs)/i.test(lower) && !EXCLUDE_TOTAL_RE.test(lower)) {
        priority = 70;
      } else if (/(sub\s*total|subtotal)/i.test(lower)) {
        priority = 45;
      }

      if (priority > 0) {
        const picked = amounts[amounts.length - 1];
        // Slight boost for appearing lower down in receipt
        scored.push({ amount: picked, score: priority + (idx / Math.max(lines.length, 1)) * 10, line });
      }
    });

    scored.sort((a, b) => b.score - a.score);

    let value = null;
    let confidence = 'low';
    let source = 'none';

    if (scored.length > 0) {
      value = scored[0].amount;
      source = 'keyword';
      if (itemsSum > 0 && Math.abs(value - itemsSum) <= Math.max(5, itemsSum * 0.15)) {
        confidence = 'high';
      } else if (scored[0].score >= 85) {
        confidence = 'high';
      } else {
        confidence = 'medium';
      }
    } else if (itemsSum > 0) {
      value = Math.round(itemsSum * 100) / 100;
      source = 'items';
      confidence = 'medium';
    }

    const sortedCandidates = Array.from(candidateAmounts)
      .sort((a, b) => b - a)
      .slice(0, 6);

    return { value, confidence, source, candidates: sortedCandidates };
  }

  function detectCategory(merchant, text, items) {
    const combined = [merchant, ...(items || []).map((i) => i.name), text].join(' ');
    for (const m of KNOWN_MERCHANTS) {
      if (m.match.test(merchant || '') || m.match.test(combined)) {
        return m.category;
      }
    }
    for (const rule of CATEGORY_KEYWORDS) {
      if (rule.regex.test(combined)) {
        return rule.category;
      }
    }
    return 'Other';
  }

  function parseReceiptText(rawText) {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const merchant = detectMerchant(lines);
    const items = parseLineItems(lines);
    const itemsSum = items.reduce((acc, it) => acc + it.qty * it.unitPrice, 0);
    const total = detectTotal(lines, itemsSum);
    const date = detectDate(lines.join('\n'));
    const time = detectTime(lines.join('\n'));
    const category = merchant.autoCategory || detectCategory(merchant.value, lines.join(' '), items);

    let description = '';
    if (merchant.value && items.length > 0) {
      description = `${merchant.value} · ${items.length} item${items.length > 1 ? 's' : ''}`;
    } else if (items.length > 0) {
      description = items.slice(0, 2).map((i) => i.name).join(', ');
    } else if (merchant.value) {
      description = merchant.value;
    }

    return {
      rawText: lines.join('\n'),
      amount: total.value,
      amountConfidence: total.confidence,
      amountSource: total.source,
      candidateAmounts: total.candidates,
      merchant: merchant.value,
      merchantConfidence: merchant.confidence,
      description,
      date: date.value,
      dateIso: date.iso,
      dateConfidence: date.confidence,
      time: time.value,
      timeConfidence: time.confidence,
      category,
      items,
      itemsSum: Math.round(itemsSum * 100) / 100
    };
  }

  /**
   * Preprocesses a receipt photo for better Tesseract OCR accuracy on thermal paper.
   */
  async function preprocessImage(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1500;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;

        // Compute min/max luminance for gentle contrast stretching
        let min = 255;
        let max = 0;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum < min) min = lum;
          if (lum > max) max = lum;
        }
        const range = Math.max(40, max - min);

        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          let norm = ((lum - min) / range) * 255;
          // Mild S-curve contrast boost without crushing faint thermal ink
          norm = norm > 165 ? Math.min(255, norm * 1.08) : Math.max(0, norm * 0.92);
          d[i] = d[i + 1] = d[i + 2] = norm;
        }
        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = dataUrl;
    });
  }

  /**
   * Compress image dataUrl into a small thumbnail suitable for localStorage.
   */
  async function createThumbnail(dataUrl, maxW = 420) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.68));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  /**
   * Runs Tesseract.js OCR on a photo dataUrl.
   */
  async function runOCR(dataUrl, onProgress) {
    if (!global.Tesseract) {
      throw new Error('OCR engine is still loading. Please try again in a moment.');
    }
    if (onProgress) onProgress({ status: 'Enhancing bill photo...', progress: 0.12 });
    const processed = await preprocessImage(dataUrl);

    const result = await global.Tesseract.recognize(processed, 'eng', {
      logger: (m) => {
        if (!onProgress) return;
        if (m.status === 'recognizing text') {
          onProgress({ status: 'Reading bill text...', progress: 0.25 + (m.progress || 0) * 0.7 });
        } else if (m.status) {
          onProgress({ status: 'Preparing OCR engine...', progress: Math.max(0.15, (m.progress || 0) * 0.25) });
        }
      }
    });

    if (onProgress) onProgress({ status: 'Extracting total & items...', progress: 0.98 });
    const parsed = parseReceiptText(result.data && result.data.text ? result.data.text : '');
    const thumb = await createThumbnail(dataUrl);
    return { parsed, thumbnail: thumb, ocrConfidence: result.data ? result.data.confidence : 0 };
  }

  /**
   * Realistic Sri Lankan sample bills rendered to thermal receipt canvas images.
   * Passed through the exact same parseReceiptText() pipeline so users can test end-to-end immediately!
   */
  const DEMO_BILLS = {
    keells: {
      merchant: 'KEELLS SUPER - GAMPAHA',
      address: 'No. 42, Colombo Rd, Gampaha',
      tel: 'TP: 033-2224567',
      items: [
        { name: 'ANCHOR FULL CREAM 400G', qty: 1, unitPrice: 1120.00 },
        { name: 'RED RAW RICE 1KG', qty: 2, unitPrice: 245.00 },
        { name: 'SAMAPOSHA 200G', qty: 2, unitPrice: 190.00 },
        { name: 'FRESH EGGS WHITE', qty: 10, unitPrice: 48.00 },
        { name: 'DILMAH TEA 200G', qty: 1, unitPrice: 540.00 }
      ],
      discount: 120.00,
      cash: 3000.00
    },
    pns: {
      merchant: 'PERERA & SONS BAKERS',
      address: 'No. 18, Main St, Kiribathgoda',
      tel: 'TP: 011-2911223',
      items: [
        { name: 'CHICKEN RICE & CURRY', qty: 2, unitPrice: 480.00 },
        { name: 'FISH BUN', qty: 3, unitPrice: 110.00 },
        { name: 'ICED COFFEE', qty: 2, unitPrice: 220.00 }
      ],
      discount: 0,
      cash: 2000.00
    },
    sarasavi: {
      merchant: 'SARASAVI BOOKSHOP',
      address: 'No. 112, High Level Rd, Nugegoda',
      tel: 'TP: 011-2820820',
      items: [
        { name: 'CR EXERCISE BOOK 120P', qty: 4, unitPrice: 185.00 },
        { name: 'ATLAS CHOTY PEN BLUE', qty: 5, unitPrice: 35.00 },
        { name: 'A4 COPY PAPER 100S', qty: 1, unitPrice: 420.00 }
      ],
      discount: 0,
      cash: 1500.00
    },
    ioc: {
      merchant: 'LANKA IOC FILLING STATION',
      address: 'Kandy Road, Kadawatha',
      tel: 'TP: 011-2928844',
      items: [
        { name: 'PETROL 92 OCTANE 5.0L', qty: 5, unitPrice: 311.00 },
        { name: 'ENGINE OIL TOP-UP', qty: 1, unitPrice: 450.00 }
      ],
      discount: 0,
      cash: 2500.00
    }
  };

  function generateDemoReceipt(key) {
    const bill = DEMO_BILLS[key] || DEMO_BILLS.keells;
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const dateStr = `${dd}/${mm}/${yyyy}`;
    const timeStr = `${hh}:${min}`;

    const subtotal = bill.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
    const netTotal = subtotal - (bill.discount || 0);
    const change = Math.max(0, bill.cash - netTotal);

    const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const textLines = [
      bill.merchant,
      bill.address,
      bill.tel,
      `DATE: ${dateStr}   TIME: ${timeStr}`,
      '--------------------------------',
      ...bill.items.map((it) => `${it.name}  ${it.qty}  ${fmt(it.unitPrice)}  ${fmt(it.qty * it.unitPrice)}`),
      '--------------------------------',
      `SUBTOTAL              ${fmt(subtotal)}`,
      ...(bill.discount > 0 ? [`DISCOUNT              -${fmt(bill.discount)}`] : []),
      `NET TOTAL         LKR ${fmt(netTotal)}`,
      `CASH                  ${fmt(bill.cash)}`,
      `BALANCE               ${fmt(change)}`,
      'THANK YOU COME AGAIN!'
    ];

    // Draw thermal receipt canvas
    const width = 460;
    const height = 270 + bill.items.length * 30 + (bill.discount > 0 ? 26 : 0);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Warm paper texture
    ctx.fillStyle = '#FCFBF7';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#E6E1D5';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, width - 16, height - 16);

    ctx.fillStyle = '#1F2928';
    ctx.textAlign = 'center';
    let y = 44;

    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(bill.merchant, width / 2, y);
    y += 22;
    ctx.font = '13px "Courier New", monospace';
    ctx.fillStyle = '#4A5755';
    ctx.fillText(bill.address, width / 2, y);
    y += 18;
    ctx.fillText(bill.tel, width / 2, y);
    y += 24;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#222E2C';
    ctx.fillText(`DATE: ${dateStr}`, 28, y);
    ctx.textAlign = 'right';
    ctx.fillText(`TIME: ${timeStr}`, width - 28, y);
    y += 18;

    ctx.strokeStyle = '#899491';
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(28, y);
    ctx.lineTo(width - 28, y);
    ctx.stroke();
    ctx.setLineDash([]);
    y += 24;

    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ITEM', 28, y);
    ctx.textAlign = 'right';
    ctx.fillText('QTY    AMT', width - 28, y);
    y += 22;

    ctx.font = '13px "Courier New", monospace';
    bill.items.forEach((it) => {
      ctx.textAlign = 'left';
      const label = it.name.length > 24 ? it.name.slice(0, 23) + '.' : it.name;
      ctx.fillText(label, 28, y);
      ctx.textAlign = 'right';
      ctx.fillText(`${it.qty}   ${fmt(it.qty * it.unitPrice)}`, width - 28, y);
      y += 28;
    });

    ctx.strokeStyle = '#899491';
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(28, y - 6);
    ctx.lineTo(width - 28, y - 6);
    ctx.stroke();
    ctx.setLineDash([]);
    y += 18;

    ctx.textAlign = 'left';
    ctx.fillText('SUBTOTAL', 28, y);
    ctx.textAlign = 'right';
    ctx.fillText(fmt(subtotal), width - 28, y);
    y += 22;

    if (bill.discount > 0) {
      ctx.textAlign = 'left';
      ctx.fillText('DISCOUNT', 28, y);
      ctx.textAlign = 'right';
      ctx.fillText(`-${fmt(bill.discount)}`, width - 28, y);
      y += 22;
    }

    ctx.font = 'bold 19px "Courier New", monospace';
    ctx.fillStyle = '#0B4B46';
    ctx.textAlign = 'left';
    ctx.fillText('NET TOTAL', 28, y + 4);
    ctx.textAlign = 'right';
    ctx.fillText(`LKR ${fmt(netTotal)}`, width - 28, y + 4);
    y += 32;

    ctx.font = '13px "Courier New", monospace';
    ctx.fillStyle = '#4A5755';
    ctx.textAlign = 'left';
    ctx.fillText('CASH', 28, y);
    ctx.textAlign = 'right';
    ctx.fillText(fmt(bill.cash), width - 28, y);
    y += 20;
    ctx.textAlign = 'left';
    ctx.fillText('BALANCE', 28, y);
    ctx.textAlign = 'right';
    ctx.fillText(fmt(change), width - 28, y);
    y += 28;

    ctx.textAlign = 'center';
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillText('THANK YOU — COME AGAIN!', width / 2, y);

    const dataUrl = canvas.toDataURL('image/png');
    const parsed = parseReceiptText(textLines.join('\n'));
    return { dataUrl, parsed };
  }

  global.SalliOCR = {
    parseReceiptText,
    runOCR,
    createThumbnail,
    generateDemoReceipt,
    detectCategory
  };
})(window);
