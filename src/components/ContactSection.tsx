import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, Phone } from 'lucide-react';
import { CONTACT_INFO, getContent } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { IntakeForm } from './IntakeForm';

interface MessengerItem {
  id: string;
  label: string;
  value: string;
  href?: string;
}

const MESSENGERS: MessengerItem[] = [
  {
    id: 'telegram',
    label: 'Telegram',
    value: CONTACT_INFO.telegram,
    href: CONTACT_INFO.telegramUrl,
  },
  {
    id: 'teleguard',
    label: 'TeleGuard ID',
    value: CONTACT_INFO.teleguard,
  },
  {
    id: 'threema',
    label: 'Threema ID',
    value: CONTACT_INFO.threema,
    href: CONTACT_INFO.threemaUrl,
  },
  {
    id: 'signal',
    label: 'Signal',
    value: CONTACT_INFO.signal,
  },
];

export const ContactSection: React.FC = () => {
  const { lang } = useLanguage();
  const t = getContent(lang).contact;

  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      window.setTimeout(() => {
        setCopied((current) => (current === id ? null : current));
      }, 1800);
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
            <h2 className="font-serif text-[34px] md:text-[42px] leading-[1.12] text-[#1D162B] text-balance">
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
                  className="text-xs text-[#79708A] hover:text-[#1D162B] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  aria-label={t.copyEmailAria}
                  title={copied === 'email' ? t.copiedLabel : t.copyEmailAria}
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
                  className="text-xs text-[#79708A] hover:text-[#1D162B] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  aria-label={t.copyPhoneAria}
                  title={copied === 'phone' ? t.copiedLabel : t.copyPhoneAria}
                >
                  {copied === 'phone' ? (
                    <Check size={14} className="text-[#5B21B6]" />
                  ) : (
                    <Copy size={14} />
                  )}
                </button>
              </div>

              <div className="bg-white border hairline rounded-sm overflow-hidden">
                <div className="px-4 py-2.5 border-b hairline bg-[#F4F1F8]/60">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#5B21B6] font-medium">
                    {t.messengersHeading}
                  </p>
                </div>
                <dl className="divide-y divide-[#1D162B]/10">
                  {MESSENGERS.map((item) => {
                    const isCopied = copied === item.id;
                    const copyAria = `${t.copyAriaPrefix} ${item.label}`;
                    return (
                      <div
                        key={item.id}
                        className="px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <dt className="text-[11px] tracking-[0.06em] text-[#79708A]">
                            {item.label}
                          </dt>
                          <dd className="mt-0.5 text-sm font-mono font-medium tabular-nums text-[#1D162B] truncate">
                            {item.href ? (
                              <a
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-[#1D162B] hover:text-[#5B21B6] transition-colors max-w-full"
                              >
                                <span className="truncate">{item.value}</span>
                                <ArrowUpRight
                                  size={13}
                                  strokeWidth={1.7}
                                  className="text-[#5B21B6] shrink-0"
                                />
                              </a>
                            ) : (
                              <span>{item.value}</span>
                            )}
                          </dd>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopy(item.value, item.id)}
                          className="text-xs text-[#79708A] hover:text-[#1D162B] inline-flex items-center gap-1 shrink-0 cursor-pointer p-1 -mr-1"
                          aria-label={copyAria}
                          title={isCopied ? t.copiedLabel : copyAria}
                        >
                          {isCopied ? (
                            <Check size={14} className="text-[#5B21B6]" />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </dl>
              </div>
            </div>

            <p className="mt-6 text-xs text-[#79708A]">{t.locationNote}</p>
          </div>

          <div className="lg:col-span-8">
            <IntakeForm />
          </div>
        </div>
      </div>
    </section>
  );
};
