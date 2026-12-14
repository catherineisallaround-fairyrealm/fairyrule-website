import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, Phone } from 'lucide-react';
import { CONTACT_INFO, getContent } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';

export const ContactSection: React.FC = () => {
  const { lang } = useLanguage();
  const t = getContent(lang).contact;

  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);
  const [formLoaded, setFormLoaded] = useState(false);

  const handleCopy = async (text: string, type: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };

  return (
    <section id="kontakt" className="py-24 lg:py-28 bg-[#FAF9FC]">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="text-xs tracking-[0.14em] text-[#5B21B6] font-medium mb-3">{t.kicker}</p>
            <h2 className="font-serif text-[34px] md:text-[42px] leading-[1.12] text-[#1D162B]">
              {t.heading}
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#584F68]">{t.intro}</p>

            <div className="mt-8 space-y-3.5">
              <div className="p-4 bg-white border hairline rounded-sm flex items-center justify-between gap-4">
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="flex items-center gap-3 min-w-0 text-[#1D162B] hover:text-[#5B21B6] transition-colors"
                >
                  <Mail size={16} strokeWidth={1.6} className="text-[#5B21B6] shrink-0" />
                  <span className="text-sm font-medium truncate">{CONTACT_INFO.email}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(CONTACT_INFO.email, 'email')}
                  className="text-xs text-[#79708A] hover:text-[#1D162B] inline-flex items-center gap-1.5 shrink-0"
                  aria-label={t.copyEmailAria}
                >
                  {copied === 'email' ? (
                    <Check size={14} className="text-[#5B21B6]" />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
              </div>

              <div className="p-4 bg-white border hairline rounded-sm flex items-center justify-between gap-4">
                <a
                  href={`tel:${CONTACT_INFO.phoneHref}`}
                  className="flex items-center gap-3 min-w-0 text-[#1D162B] hover:text-[#5B21B6] transition-colors"
                >
                  <Phone size={16} strokeWidth={1.6} className="text-[#5B21B6] shrink-0" />
                  <span className="text-sm font-mono font-medium tabular-nums truncate">
                    {CONTACT_INFO.phoneDisplay}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(CONTACT_INFO.phoneDisplay, 'phone')}
                  className="text-xs text-[#79708A] hover:text-[#1D162B] inline-flex items-center gap-1.5 shrink-0"
                  aria-label={t.copyPhoneAria}
                >
                  {copied === 'phone' ? (
                    <Check size={14} className="text-[#5B21B6]" />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
              </div>
            </div>

            <p className="mt-6 text-xs text-[#79708A]">{t.locationNote}</p>
          </div>

          <div className="lg:col-span-8">
            <div className="bg-white border hairline-strong rounded-sm overflow-hidden">
              <div className="px-6 py-4 border-b hairline bg-[#F6F3FB] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-[22px] leading-tight text-[#1D162B]">
                    {t.formHeading}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#584F68]">{t.formSubline}</p>
                </div>
                <a
                  href={CONTACT_INFO.intakeFormDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white text-[#5B21B6] border hairline-strong rounded-sm hover:bg-[#5B21B6] hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.openNewTab}</span>
                  <ArrowUpRight size={14} strokeWidth={1.7} />
                </a>
              </div>

              <div className="relative bg-white min-h-[760px] md:min-h-[840px]">
                {!formLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white text-sm text-[#584F68]">
                    {t.loadingForm}
                  </div>
                )}
                <iframe
                  src={CONTACT_INFO.intakeFormEmbedUrl}
                  title={t.iframeTitle}
                  onLoad={() => setFormLoaded(true)}
                  className="w-full h-[760px] md:h-[840px] border-0 block"
                >
                  {t.loadingForm}
                </iframe>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
