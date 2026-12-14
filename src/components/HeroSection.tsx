import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { getContent, SITE_ASSETS } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';

export const HeroSection: React.FC = () => {
  const { lang } = useLanguage();
  const t = getContent(lang).hero;

  return (
    <section id="top" className="pt-28 md:pt-32 bg-[#FAF9FC] border-b hairline">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8 pb-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="flex items-center gap-4 mb-6">
              <SafeImage
                src={SITE_ASSETS.fairyLogo}
                alt="FairyRule Signet"
                className="w-12 h-12 object-contain mix-blend-multiply shrink-0"
                fallbackLabel="FR"
              />
              <p className="text-xs tracking-[0.14em] text-[#5B21B6] font-medium">{t.kicker}</p>
            </div>

            <h1
              className="font-serif font-medium text-[#1D162B] leading-[1.06] tracking-[-0.015em]"
              style={{ fontSize: 'clamp(2.5rem, 4.4vw, 3.85rem)' }}
            >
              {t.headline}
            </h1>

            <p className="mt-6 text-[15px] md:text-[17px] leading-[1.72] text-[#584F68] max-w-[54ch]">
              {t.lead}
            </p>

            <p className="mt-6 pt-5 border-t hairline font-serif italic text-[21px] md:text-[23px] leading-[1.4] text-[#1D162B] max-w-[44ch]">
              {t.quote}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <a
                href="#kontakt"
                className="px-7 py-3.5 text-sm font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors whitespace-nowrap shrink-0"
              >
                {t.primaryCta}
              </a>
              <a
                href="#fairyrealm"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#1D162B] hover:text-[#5B21B6] transition-colors whitespace-nowrap shrink-0 py-2"
              >
                <span>{t.secondaryCta}</span>
                <ArrowDownRight size={16} strokeWidth={1.6} />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[340px] lg:min-h-[500px] w-full overflow-hidden rounded-sm border hairline bg-white p-2.5">
              <SafeImage
                src={SITE_ASSETS.heroMask}
                alt={t.maskAlt}
                className="w-full h-full object-cover object-center rounded-[2px]"
                fallbackLabel="FairyRule"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-t hairline bg-white">
        <div className="mx-auto max-w-[1200px] px-6 lg:px-8 py-14 lg:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs tracking-[0.14em] text-[#5B21B6] font-medium mb-2">
                {t.philosophyKicker}
              </p>
              <h2 className="font-serif text-[26px] md:text-[34px] leading-[1.16] text-[#1D162B]">
                {t.philosophyHeading}
              </h2>
            </div>
            <p className="text-xs text-[#79708A] md:text-right">{t.philosophyMeta}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {t.philosophyPillars.map((item, idx) => (
              <div
                key={item.index}
                className={idx > 0 ? 'lg:border-l lg:hairline lg:pl-7' : ''}
              >
                <span className="font-mono text-xs font-medium text-[#9A6F28] tabular-nums block mb-2.5">
                  {item.index}.
                </span>
                <h3 className="font-serif text-[21px] leading-[1.2] text-[#1D162B]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.65] text-[#584F68]">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 pt-12 border-t hairline grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs tracking-[0.14em] text-[#5B21B6] font-medium mb-2.5">
                {t.goalsKicker}
              </p>
              <h3 className="font-serif text-[26px] md:text-[32px] leading-[1.16] text-[#1D162B]">
                {t.goalsHeading}
              </h3>
              <p className="mt-4 text-[15px] leading-[1.7] text-[#584F68] max-w-[48ch]">
                {t.goalsIntro}
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {t.goalAreas.map((goal) => (
                <div key={goal.title} className="pt-4 border-t hairline">
                  <h4 className="text-[15px] font-medium text-[#1D162B]">{goal.title}</h4>
                  <p className="mt-1.5 text-sm leading-[1.6] text-[#584F68]">{goal.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
