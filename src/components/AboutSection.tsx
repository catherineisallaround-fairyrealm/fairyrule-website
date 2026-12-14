import React from 'react';
import { getContent, SITE_ASSETS } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { SafeImage } from './SafeImage';

export const AboutSection: React.FC = () => {
  const { lang } = useLanguage();
  const t = getContent(lang).about;

  return (
    <section id="ueber-mich" className="py-24 lg:py-28 border-b hairline bg-[#F4F1F8]">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <div className="lg:col-span-5">
            <div className="h-full min-h-[380px] lg:min-h-[520px] w-full overflow-hidden rounded-sm border hairline bg-white p-2.5">
              <SafeImage
                src={SITE_ASSETS.aboutPortrait}
                alt={t.portraitAlt}
                className="w-full h-full object-cover object-center rounded-[2px]"
                fallbackLabel="Cat the Fairy"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs tracking-[0.14em] text-[#5B21B6] font-medium mb-3">{t.kicker}</p>
            <h2 className="font-serif text-[34px] md:text-[44px] leading-[1.12] text-[#1D162B]">
              {t.heading}
            </h2>

            <div className="mt-6 space-y-5 text-[15px] md:text-base leading-[1.75] text-[#584F68] max-w-[60ch]">
              {t.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <dl className="mt-10 pt-8 border-t hairline grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <dt className="text-xs text-[#79708A]">{t.locationLabel}</dt>
                <dd className="mt-1.5 text-sm font-medium text-[#1D162B]">{t.locationValue}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#79708A]">{t.languagesLabel}</dt>
                <dd className="mt-1.5 text-sm font-medium text-[#1D162B]">{t.languagesValue}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#79708A]">{t.experienceLabel}</dt>
                <dd className="mt-1.5 text-sm font-medium text-[#1D162B]">{t.experienceValue}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
};
