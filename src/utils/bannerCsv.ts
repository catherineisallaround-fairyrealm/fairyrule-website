import type { PromoBannerItem } from '../components/PromoBanner';

export function isAllowedPublicGoogleSheetUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname.toLowerCase() === 'docs.google.com' &&
      parsed.pathname.startsWith('/spreadsheets/')
    );
  } catch {
    return false;
  }
}

function parseCsv(csvText: string): string[][] {
  const clean = String(csvText || '').replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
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

function sanitizeLink(raw: string): string {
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

function sanitizeImageUrl(raw: string): string {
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

function isTruthyFlag(raw: string): boolean {
  const v = String(raw || '')
    .trim()
    .toLowerCase();
  return (
    v === 'ja' ||
    v === 'yes' ||
    v === 'true' ||
    v === '1' ||
    v === 'aktiv' ||
    v === 'active' ||
    v === 'x'
  );
}

function getTodayZurichIso(): string {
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

function isWithinDateWindow(startRaw: string, endRaw: string, todayIso: string): boolean {
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const start = String(startRaw || '').trim();
  const end = String(endRaw || '').trim();
  if (start && datePattern.test(start) && todayIso < start) return false;
  if (end && datePattern.test(end) && todayIso > end) return false;
  return true;
}

export function extractActiveBannersClient(csvText: string): PromoBannerItem[] {
  const rows = parseCsv(csvText);
  if (rows.length < 2) return [];

  const todayIso = getTodayZurichIso();
  const headers = rows[0].map((h) => h.toLowerCase().replace(/\s+/g, '_'));
  const getCell = (row: string[], ...keys: string[]): string => {
    for (const key of keys) {
      const idx = headers.indexOf(key);
      if (idx !== -1 && row[idx]) {
        return row[idx].trim();
      }
    }
    return '';
  };

  const banners: PromoBannerItem[] = [];
  for (let i = 1; i < rows.length; i += 1) {
    const row = rows[i];
    if (!isTruthyFlag(getCell(row, 'aktiv', 'active', 'status'))) continue;

    const start = getCell(row, 'start', 'startdatum', 'from');
    const end = getCell(row, 'ende', 'enddatum', 'until', 'to');
    if (!isWithinDateWindow(start, end, todayIso)) continue;

    const titleDe = getCell(row, 'titel_de', 'titel', 'title_de', 'title');
    const textDe = getCell(
      row,
      'text_de',
      'text',
      'beschreibung_de',
      'description_de',
      'description'
    );
    const buttonDe = getCell(row, 'button_de', 'button', 'cta_de', 'cta');

    const titleEn = getCell(row, 'titel_en', 'title_en') || titleDe;
    const textEn = getCell(row, 'text_en', 'beschreibung_en', 'description_en') || textDe;
    const buttonEn = getCell(row, 'button_en', 'cta_en') || buttonDe;

    if (!titleDe && !textDe && !titleEn && !textEn) continue;

    banners.push({
      id: `sheet-row-${i + 1}-${(titleDe || textDe).slice(0, 24)}`,
      labelDe: (getCell(row, 'label_de', 'kicker_de', 'kategorie_de') || 'Aktuell').slice(0, 40),
      labelEn: (getCell(row, 'label_en', 'kicker_en', 'kategorie_en') || 'Featured').slice(0, 40),
      titleDe: titleDe.slice(0, 140),
      titleEn: titleEn.slice(0, 140),
      textDe: textDe.slice(0, 280),
      textEn: textEn.slice(0, 280),
      buttonDe: buttonDe.slice(0, 48),
      buttonEn: buttonEn.slice(0, 48),
      link: sanitizeLink(getCell(row, 'link', 'url', 'button_link')),
      imageUrl: sanitizeImageUrl(getCell(row, 'bild_url', 'bild', 'image_url', 'image')),
    });
  }

  return banners;
}
