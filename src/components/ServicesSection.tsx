import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import { getContent } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { SafeImage } from './SafeImage';

export const ServicesSection: React.FC = () => {
  const { lang } = useLanguage();
  const t = getContent(lang).services;

  const featured = t.pillars.find((p) => p.featured);
  const secondary = t.pillars.filter((p) => !p.featured);

  return (
    <section id="angebot" className="py-24 lg:py-28 border-b hairline bg-[#F4F1F8]">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="max-w-[680px] mb-14">
          <p className="text-xs tracking-[0.14em] text-[#5B21B6] font-medium mb-3">{t.kicker}</p>
          <h2 className="font-serif text-[34px] md:text-[44px] leading-[1.12] text-[#1D162B]">
            {t.heading}
          </h2>
          <p className="mt-4 text-[15px] md:text-base leading-[1.7] text-[#584F68]">{t.intro}</p>
        </div>

        <div className="space-y-6">
          {featured && (
            <article className="bg-white border hairline rounded-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch transition-colors duration-200 hover:border-[#5B21B6]/35">
              <div className="lg:col-span-5 min-h-[260px] lg:min-h-full overflow-hidden border-b lg:border-b-0 lg:border-r hairline bg-[#EDE8F4]">
                <SafeImage
                  src={featured.image}
                  alt={featured.imageAlt}
                  className="w-full h-full object-cover object-center"
                  fallbackLabel={featured.title}
                />
              </div>

              <div className="lg:col-span-7 p-7 md:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
                    <span className="font-mono text-xs font-medium text-[#9A6F28] tabular-nums">
                      {featured.index}.
                    </span>
                    <span className="font-mono text-xs font-medium text-[#5B21B6] tabular-nums">
                      {featured.priceLabel}
                    </span>
                  </div>
                  <h3 className="font-serif text-[28px] md:text-[34px] leading-[1.15] text-[#1D162B]">
                    {featured.title}
                  </h3>
                  <p className="mt-4 text-[15px] leading-[1.7] text-[#584F68] max-w-[56ch]">
                    {featured.summary}
                  </p>

                  <ul className="mt-7 pt-6 border-t hairline grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#3F374E]">
                    {featured.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2.5">
                        <span className="text-[#5B21B6] select-none" aria-hidden="true">
                          –
                        </span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-6 border-t hairline flex items-center justify-between gap-4">
                  <span className="text-xs text-[#79708A]">{t.appIncluded}</span>
                  <a
                    href="#kontakt"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B21B6] hover:text-[#4C1D95] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{t.featuredCta}</span>
                    <ArrowDownRight size={14} strokeWidth={1.7} />
                  </a>
                </div>
              </div>
            </article>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {secondary.map((pillar) => (
              <article
                key={pillar.index}
                className="bg-white border hairline rounded-sm overflow-hidden flex flex-col justify-between transition-colors duration-200 hover:border-[#5B21B6]/35"
              >
                <div>
                  <div className="aspect-[16/9] w-full overflow-hidden border-b hairline bg-[#EDE8F4]">
                    <SafeImage
                      src={pillar.image}
                      alt={pillar.imageAlt}
                      className="w-full h-full object-cover object-center"
                      fallbackLabel={pillar.title}
                    />
                  </div>

                  <div className="p-7 md:p-9 pb-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3.5">
                      <span className="font-mono text-xs font-medium text-[#9A6F28] tabular-nums">
                        {pillar.index}.
                      </span>
                      <span className="font-mono text-xs font-medium text-[#5B21B6] tabular-nums">
                        {pillar.priceLabel}
                      </span>
                    </div>
                    <h3 className="font-serif text-[26px] md:text-[30px] leading-[1.18] text-[#1D162B]">
                      {pillar.title}
                    </h3>
                    <p className="mt-3.5 text-[15px] leading-[1.7] text-[#584F68] max-w-[54ch]">
                      {pillar.summary}
                    </p>
                  </div>
                </div>

                <div className="mx-7 md:mx-9 mb-8">
                  <ul className="pt-5 border-t hairline space-y-2.5 text-sm text-[#3F374E]">
                    {pillar.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2.5">
                        <span className="text-[#5B21B6] select-none" aria-hidden="true">
                          –
                        </span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7 pt-5 border-t hairline flex items-center justify-end">
                    <a
                      href="#kontakt"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B21B6] hover:text-[#4C1D95] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{t.cardCta}</span>
                      <ArrowDownRight size={14} strokeWidth={1.7} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
