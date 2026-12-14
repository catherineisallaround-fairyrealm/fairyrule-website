import React, { useState } from 'react';
import { X } from 'lucide-react';
import { getContent, SITE_ASSETS } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { SafeImage } from './SafeImage';

export const Footer: React.FC = () => {
  const { lang, setLang } = useLanguage();
  const content = getContent(lang);
  const t = content.footer;

  const [legalTab, setLegalTab] = useState<'impressum' | 'datenschutz' | null>(null);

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
                href="#top"
                className="font-display text-[20px] leading-none tracking-[0.05em] text-[#1D162B]"
              >
                FairyRule
              </a>
              <p className="mt-1.5 text-xs text-[#79708A]">{t.locationLine}</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-x-7 gap-y-3 text-xs font-medium text-[#584F68]">
            {content.nav.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#5B21B6] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a href="#kontakt" className="hover:text-[#5B21B6] transition-colors">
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
            <button
              type="button"
              onClick={() => setLegalTab('impressum')}
              className="hover:text-[#1D162B] transition-colors cursor-pointer"
            >
              {t.imprint}
            </button>
            <button
              type="button"
              onClick={() => setLegalTab('datenschutz')}
              className="hover:text-[#1D162B] transition-colors cursor-pointer"
            >
              {t.privacy}
            </button>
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
          onClick={() => setLegalTab(null)}
        >
          <div
            className="w-full max-w-[540px] bg-white border hairline-strong rounded-sm p-7 md:p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b hairline">
              <h3 className="font-serif text-[26px] text-[#1D162B]">
                {legalTab === 'impressum' ? t.imprint : t.privacy}
              </h3>
              <button
                type="button"
                onClick={() => setLegalTab(null)}
                className="w-9 h-9 rounded-sm border hairline flex items-center justify-center text-[#584F68] hover:text-[#1D162B]"
                aria-label={t.closeAria}
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
            <div className="mt-5 text-sm leading-[1.7] text-[#584F68] space-y-3">
              {(legalTab === 'impressum' ? t.imprintBody : t.privacyBody).map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
