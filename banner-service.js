const CACHE_TTL_MS = 60_000;
const FETCH_TIMEOUT_MS = 5_000;
const MAX_CSV_BYTES = 128 * 1024;
const MAX_REDIRECTS = 3;

let cache = {
  url: '',
  expiresAt: 0,
  data: null,
};

function isAllowedGoogleSheetUrl(rawUrl, allowRedirectHosts = false) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host === 'docs.google.com') {
      return parsed.pathname.startsWith('/spreadsheets/');
    }
    if (allowRedirectHosts) {
      return (
        host.endsWith('.googleusercontent.com') ||
        host === 'googleusercontent.com' ||
        host === 'docs.google.com'
      );
    }
    return false;
  } catch {
    return false;
  }
}

async function fetchGoogleSheetCsv(initialUrl) {
  if (!isAllowedGoogleSheetUrl(initialUrl, false)) {
    return null;
  }

  let currentUrl = initialUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const response = await fetch(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        Accept: 'text/csv,text/plain;q=0.9,*/*;q=0.1',
        'User-Agent': 'FairyRule-BannerFetcher/1.0',
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) return null;
      const nextUrl = new URL(location, currentUrl).toString();
      if (!isAllowedGoogleSheetUrl(nextUrl, true)) {
        return null;
      }
      currentUrl = nextUrl;
      continue;
    }

    if (!response.ok) {
      return null;
    }

    const contentLength = Number(response.headers.get('content-length') || 0);
    if (contentLength > MAX_CSV_BYTES) {
      return null;
    }

    const text = await response.text();
    if (Buffer.byteLength(text, 'utf8') > MAX_CSV_BYTES) {
      return null;
    }
    return text;
  }

  return null;
}

export function parseCsv(csvText) {
  const clean = String(csvText || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i += 1;
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.length > 0));
}

function sanitizeLink(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (val.startsWith('#') || (val.startsWith('/') && !val.startsWith('//'))) {
    return val;
  }
  try {
    const parsed = new URL(val);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeImageUrl(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  try {
    const parsed = new URL(val);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function isTruthyFlag(raw) {
  const v = String(raw || '')
    .trim()
    .toLowerCase();
  return v === 'ja' || v === 'yes' || v === 'true' || v === '1' || v === 'aktiv' || v === 'active' || v === 'x';
}

function getTodayZurichIso() {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Zurich',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // fallback below
  }
  return new Date().toISOString().slice(0, 10);
}

function isWithinDateWindow(startRaw, endRaw, todayIso) {
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const start = String(startRaw || '').trim();
  const end = String(endRaw || '').trim();
  if (start && datePattern.test(start) && todayIso < start) return false;
  if (end && datePattern.test(end) && todayIso > end) return false;
  return true;
}

export function extractActiveBannersFromCsv(csvText, todayIso = getTodayZurichIso()) {
  const rows = parseCsv(csvText);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().replace(/\s+/g, '_'));
  const getCell = (row, ...keys) => {
    for (const key of keys) {
      const idx = headers.indexOf(key);
      if (idx !== -1 && row[idx]) {
        return row[idx].trim();
      }
    }
    return '';
  };

  const banners = [];
  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    const activeVal = getCell(row, 'aktiv', 'active', 'status');
    if (!isTruthyFlag(activeVal)) continue;

    const start = getCell(row, 'start', 'startdatum', 'from');
    const end = getCell(row, 'ende', 'enddatum', 'until', 'to');
    if (!isWithinDateWindow(start, end, todayIso)) continue;

    const titleDe = getCell(row, 'titel_de', 'titel', 'title_de', 'title');
    const textDe = getCell(row, 'text_de', 'text', 'beschreibung_de', 'description_de', 'description');
    const buttonDe = getCell(row, 'button_de', 'button', 'cta_de', 'cta');

    const titleEn = getCell(row, 'titel_en', 'title_en') || titleDe;
    const textEn = getCell(row, 'text_en', 'beschreibung_en', 'description_en') || textDe;
    const buttonEn = getCell(row, 'button_en', 'cta_en') || buttonDe;

    if (!titleDe && !textDe && !titleEn && !textEn) continue;

    const link = sanitizeLink(getCell(row, 'link', 'url', 'button_link'));
    const imageUrl = sanitizeImageUrl(getCell(row, 'bild_url', 'bild', 'image_url', 'image'));
    const labelDe = getCell(row, 'label_de', 'kicker_de', 'kategorie_de') || 'Aktuell';
    const labelEn = getCell(row, 'label_en', 'kicker_en', 'kategorie_en') || 'Featured';

    banners.push({
      id: `sheet-row-${i + 1}-${(titleDe || textDe).slice(0, 24)}`,
      labelDe: labelDe.slice(0, 40),
      labelEn: labelEn.slice(0, 40),
      titleDe: titleDe.slice(0, 140),
      titleEn: titleEn.slice(0, 140),
      textDe: textDe.slice(0, 280),
      textEn: textEn.slice(0, 280),
      buttonDe: buttonDe.slice(0, 48),
      buttonEn: buttonEn.slice(0, 48),
      link,
      imageUrl,
    });
  }

  return banners;
}

export async function getActiveBannerPayload() {
  const sheetUrl = (
    process.env.BANNER_SHEET_CSV_URL ||
    process.env.VITE_BANNER_SHEET_CSV_URL ||
    ''
  ).trim();

  if (!sheetUrl) {
    return { configured: false, banner: null, banners: [] };
  }

  const now = Date.now();
  if (cache.url === sheetUrl && cache.expiresAt > now && cache.data) {
    return cache.data;
  }

  try {
    const csvText = await fetchGoogleSheetCsv(sheetUrl);
    if (!csvText) {
      return { configured: true, banner: null, banners: [] };
    }
    const banners = extractActiveBannersFromCsv(csvText);
    const payload = {
      configured: true,
      banner: banners[0] || null,
      banners,
    };
    cache = {
      url: sheetUrl,
      expiresAt: now + CACHE_TTL_MS,
      data: payload,
    };
    return payload;
  } catch {
    return { configured: true, banner: null, banners: [] };
  }
}
