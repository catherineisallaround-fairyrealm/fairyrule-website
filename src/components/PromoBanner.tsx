import React, { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  extractActiveBannersClient,
  isAllowedPublicGoogleSheetUrl,
} from '../utils/bannerCsv';

export interface PromoBannerItem {
  id: string;
  labelDe: string;
  labelEn: string;
  titleDe: string;
  titleEn: string;
  textDe: string;
  textEn: string;
  buttonDe: string;
  buttonEn: string;
  link: string;
  imageUrl: string;
}

interface BannerApiResponse {
  configured: boolean;
  banner: PromoBannerItem | null;
  banners?: PromoBannerItem[];
}

const DISMISS_PREFIX = 'fairyrule_banner_dismissed_';

function isSafeHref(raw: string): boolean {
  const val = raw.trim();
  if (!val) return false;
  if (val.startsWith('#') || (val.startsWith('/') && !val.startsWith('//'))) return true;
  try {
    const u = new URL(val);
    return (
      u.protocol === 'https:' ||
      u.protocol === 'http:' ||
      u.protocol === 'mailto:' ||
      u.protocol === 'tel:'
    );
  } catch {
    return false;
  }
}

function isSafeImageUrl(raw: string): boolean {
  const val = raw.trim();
  if (!val) return false;
  try {
    return new URL(val).protocol === 'https:';
  } catch {
    return false;
  }
}

function isExternalHttpUrl(raw: string): boolean {
  return raw.startsWith('http://') || raw.startsWith('https://');
}

export const PromoBanner: React.FC = () => {
  const { lang } = useLanguage();
  const [banner, setBanner] = useState<PromoBannerItem | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const applyBanner = (item: PromoBannerItem | null) => {
      if (!active || !item) return;
      try {
        if (window.sessionStorage.getItem(`${DISMISS_PREFIX}${item.id}`) === '1') {
          return;
        }
      } catch {
        // ignore storage errors
      }
      setImgFailed(false);
      setBanner(item);
    };

    const loadBanner = async () => {
      try {
        const res = await fetch('/api/banner', { signal: controller.signal });
        const ct = res.headers.get('content-type') || '';
        if (res.ok && ct.includes('application/json')) {
          const data = (await res.json()) as BannerApiResponse;
          if (data?.banner) {
            applyBanner(data.banner);
            return;
          }
          if (data?.configured) return;
        }
      } catch {
        // fall through to direct public CSV fallback
      }

      const publicSheetUrl =
        typeof __BANNER_SHEET_URL__ === 'string' ? __BANNER_SHEET_URL__.trim() : '';
      if (!publicSheetUrl || !isAllowedPublicGoogleSheetUrl(publicSheetUrl)) return;

      try {
        const csvRes = await fetch(publicSheetUrl, { signal: controller.signal });
        if (!csvRes.ok) return;
        const csvText = await csvRes.text();
        const items = extractActiveBannersClient(csvText);
        if (items[0]) {
          applyBanner(items[0]);
        }
      } catch {
        // Fail silently when offline or sheet unavailable
      }
    };

    void loadBanner();

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (!banner || dismissed) return null;

  const label = lang === 'en' ? banner.labelEn || banner.labelDe : banner.labelDe;
  const title = lang === 'en' ? banner.titleEn || banner.titleDe : banner.titleDe;
  const text = lang === 'en' ? banner.textEn || banner.textDe : banner.textDe;
  const buttonText =
    (lang === 'en' ? banner.buttonEn || banner.buttonDe : banner.buttonDe) ||
    (lang === 'en' ? 'Learn more' : 'Mehr erfahren');
  const safeHref = isSafeHref(banner.link) ? banner.link.trim() : '';
  const safeImg = !imgFailed && isSafeImageUrl(banner.imageUrl) ? banner.imageUrl.trim() : '';
  const external = safeHref ? isExternalHttpUrl(safeHref) : false;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(`${DISMISS_PREFIX}${banner.id}`, '1');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <aside
      aria-label={lang === 'en' ? 'Current announcement' : 'Aktueller Hinweis'}
      className="pt-18 bg-[#F3EEF9] border-b hairline"
    >
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          {safeImg && (
            <img
              src={safeImg}
              alt={title || label}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-16 h-12 sm:w-20 sm:h-14 object-cover rounded-[2px] border hairline bg-white shrink-0"
            />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              {label && (
                <span className="text-xs font-medium tracking-[0.12em] text-[#9A6F28] shrink-0">
                  {label}
                </span>
              )}
              {label && title && (
                <span aria-hidden="true" className="text-xs text-[#B9AECB]">
                  ·
                </span>
              )}
              {title && (
                <p className="font-serif text-[19px] md:text-[21px] leading-snug text-[#1D162B]">
                  {title}
                </p>
              )}
            </div>
            {text && (
              <p className="mt-0.5 text-sm leading-[1.55] text-[#584F68] max-w-[72ch]">{text}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
          {safeHref && (
            <a
              href={safeHref}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{buttonText}</span>
              {external ? (
                <ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true" />
              ) : (
                <ArrowDownRight size={14} strokeWidth={1.7} aria-hidden="true" />
              )}
            </a>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={lang === 'en' ? 'Dismiss announcement' : 'Hinweis schließen'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-sm text-[#584F68] hover:text-[#1D162B] hover:bg-white/70 transition-colors cursor-pointer shrink-0"
          >
            <X size={16} strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </aside>
  );
};
