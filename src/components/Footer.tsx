import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CONTACT_INFO, getContent, SITE_ASSETS } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { SafeImage } from './SafeImage';

type LegalTab = 'impressum' | 'datenschutz' | 'terms';

function getLegalTabFromPath(pathname: string): LegalTab | null {
  const clean = pathname.replace(/\/+$/, '');
  if (clean === '/imprint' || clean === '/impressum') return 'impressum';
  if (clean === '/privacy' || clean === '/datenschutz') return 'datenschutz';
  if (clean === '/terms' || clean === '/agb' || clean === '/legal') return 'terms';
  return null;
}

const LEGAL_PATHS: Record<LegalTab, string> = {
  impressum: '/imprint',
  datenschutz: '/privacy',
  terms: '/terms',
};

export const Footer: React.FC = () => {
  const { lang, setLang } = useLanguage();
  const content = getContent(lang);
  const t = content.footer;

  const [legalTab, setLegalTab] = useState<LegalTab | null>(() =>
    typeof window !== 'undefined' ? getLegalTabFromPath(window.location.pathname) : null
  );

  useEffect(() => {
    const onPopState = () => {
      setLegalTab(getLegalTabFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openLegal = (e: React.MouseEvent<HTMLAnchorElement>, tab: LegalTab) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setLegalTab(tab);
    try {
      window.history.pushState({}, '', LEGAL_PATHS[tab]);
    } catch {
      // ignore history errors in sandboxed iframes
    }
  };

  const closeLegal = () => {
    setLegalTab(null);
    if (getLegalTabFromPath(window.location.pathname)) {
      try {
        window.history.pushState({}, '', '/');
      } catch {
        // ignore history errors
      }
    }
  };

  const scrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    targetPath?: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const el = document.getElementById(sectionId);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (targetPath) {
      try {
        window.history.pushState({}, '', targetPath);
      } catch {
        // ignore history errors
      }
    }
  };

  const legalTitle =
    legalTab === 'impressum' ? t.imprint : legalTab === 'datenschutz' ? t.privacy : t.terms;
  const legalBody =
    legalTab === 'impressum'
      ? t.imprintBody
      : legalTab === 'datenschutz'
        ? t.privacyBody
        : t.termsBody;

  return (
    <>
      <footer className="border-t hairline bg-white">
        <div className="mx-auto max-w-[1200px] px-6 lg:px-8 py-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="flex items-center gap-3.5">
            <SafeImage
              src={SITE_ASSETS.fairyLogo}
              alt="FairyRule Logo"
              className="w-10 h-10 object-contain mix-blend-multiply shrink-0"
              fallbackLabel="FR"
            />
            <div>
              <a
                href="/"
                onClick={(e) => scrollToSection(e, 'top', '/')}
                className="font-display text-[20px] leading-none tracking-[0.05em] text-[#1D162B]"
              >
                FairyRule
              </a>
              <p className="mt-1.5 text-xs text-[#79708A]">{t.locationLine}</p>
              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#79708A]">
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="hover:text-[#5B21B6] transition-colors"
                >
                  {CONTACT_INFO.email}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href={`tel:${CONTACT_INFO.phoneHref}`}
                  className="font-mono tabular-nums hover:text-[#5B21B6] transition-colors"
                >
                  {CONTACT_INFO.phoneDisplay}
                </a>
              </div>
            </div>
          </div>

          <nav
            className="flex flex-wrap items-center gap-x-7 gap-y-3 text-xs font-medium text-[#584F68]"
            aria-label="Footer Navigation"
          >
            {content.nav.links.map((link) => {
              const isAbout = link.href === '#ueber-mich';
              return (
                <a
                  key={link.href}
                  href={isAbout ? '/about' : link.href}
                  onClick={
                    isAbout ? (e) => scrollToSection(e, 'ueber-mich', '/about') : undefined
                  }
                  className="hover:text-[#5B21B6] transition-colors"
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="/contact"
              onClick={(e) => scrollToSection(e, 'kontakt', '/contact')}
              className="hover:text-[#5B21B6] transition-colors"
            >
              {t.contactLink}
            </a>
          </nav>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#79708A]">
            <button
              type="button"
              onClick={() => setLang('de')}
              className={`transition-colors cursor-pointer ${
                lang === 'de' ? 'font-medium text-[#5B21B6]' : 'hover:text-[#1D162B]'
              }`}
            >
              DE
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`transition-colors cursor-pointer ${
                lang === 'en' ? 'font-medium text-[#5B21B6]' : 'hover:text-[#1D162B]'
              }`}
            >
              EN
            </button>
            <span aria-hidden="true">·</span>
            <a
              href="/imprint"
              onClick={(e) => openLegal(e, 'impressum')}
              className="hover:text-[#1D162B] transition-colors"
            >
              {t.imprint}
            </a>
            <a
              href="/privacy"
              onClick={(e) => openLegal(e, 'datenschutz')}
              className="hover:text-[#1D162B] transition-colors"
            >
              {t.privacy}
            </a>
            <a
              href="/terms"
              onClick={(e) => openLegal(e, 'terms')}
              className="hover:text-[#1D162B] transition-colors"
            >
              {t.terms}
            </a>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()} FairyRule</span>
          </div>
        </div>
      </footer>

      {legalTab && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D162B]/45 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={closeLegal}
        >
          <div
            className="w-full max-w-[540px] bg-white border hairline-strong rounded-sm p-7 md:p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b hairline">
              <h3 className="font-serif text-[26px] text-[#1D162B]">{legalTitle}</h3>
              <button
                type="button"
                onClick={closeLegal}
                className="w-9 h-9 rounded-sm border hairline flex items-center justify-center text-[#584F68] hover:text-[#1D162B]"
                aria-label={t.closeAria}
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
            <div className="mt-5 text-sm leading-[1.7] text-[#584F68] space-y-3">
              {legalBody.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
