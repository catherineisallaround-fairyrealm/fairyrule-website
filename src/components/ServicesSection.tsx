import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import { getContent } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { SafeImage } from './SafeImage';

export const ServicesSection: React.FC = () => {
  const { lang } = useLanguage();
  const t = getContent(lang).services;

  return (
    <section id="angebot" className="py-24 lg:py-28 border-b hairline bg-[#F4F1F8]">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-[660px]">
            <p className="text-xs tracking-[0.14em] text-[#5B21B6] font-medium mb-3">{t.kicker}</p>
            <h2 className="font-serif text-[34px] md:text-[44px] leading-[1.12] text-[#1D162B] text-balance">
              {t.heading}
            </h2>
            <p className="mt-4 text-[15px] md:text-base leading-[1.7] text-[#584F68]">{t.intro}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#584F68] lg:pb-1">
            <span className="font-medium text-[#1D162B]">{t.appIncluded}</span>
            <span aria-hidden="true" className="text-[#B9AECB]">
              ·
            </span>
            <span>{t.noObligation}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {t.pillars.map((pillar) => {
            const isWeekly = pillar.index === '02';
            return (
              <article
                key={pillar.index}
                className={`bg-white rounded-sm overflow-hidden flex flex-col justify-between border transition-colors duration-200 ${
                  isWeekly
                    ? 'border-[#5B21B6]/45'
                    : 'hairline hover:border-[#5B21B6]/35'
                }`}
              >
                <div>
                  <div className="h-44 w-full overflow-hidden border-b hairline bg-[#EDE8F4]">
                    <SafeImage
                      src={pillar.image}
                      alt={pillar.imageAlt}
                      className="w-full h-full object-cover object-center"
                      fallbackLabel={pillar.title}
                    />
                  </div>

                  <div className="p-6 md:p-7">
                    <div className="flex items-center gap-2 text-xs text-[#79708A]">
                      <span className="font-mono font-medium text-[#9A6F28] tabular-nums">
                        {pillar.index}.
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{pillar.cadenceLabel}</span>
                    </div>

                    <h3 className="mt-3 font-serif text-[26px] leading-[1.16] text-[#1D162B]">
                      {pillar.title}
                    </h3>

                    <div className="mt-4 pb-5 border-b hairline flex items-baseline gap-2">
                      <span className="font-serif text-[28px] leading-none font-medium text-[#5B21B6] tabular-nums">
                        {pillar.priceMain}
                      </span>
                      <span className="text-xs text-[#584F68]">{pillar.priceSub}</span>
                    </div>

                    <p className="mt-4 text-sm leading-[1.65] text-[#584F68]">{pillar.summary}</p>

                    <ul className="mt-5 space-y-2.5 text-sm text-[#3F374E]">
                      {pillar.details.map((detail) => (
                        <li key={detail} className="flex items-start gap-2.5">
                          <span className="text-[#5B21B6] select-none shrink-0" aria-hidden="true">
                            –
                          </span>
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-6 md:px-7 pb-6 md:pb-7 pt-2">
                  <a
                    href="#kontakt"
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                      isWeekly
                        ? 'bg-[#5B21B6] text-white hover:bg-[#4C1D95]'
                        : 'bg-[#F6F3FB] text-[#5B21B6] border hairline-strong hover:bg-[#5B21B6] hover:text-white'
                    }`}
                  >
                    <span>{pillar.featured ? t.featuredCta : t.cardCta}</span>
                    <ArrowDownRight size={14} strokeWidth={1.7} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 bg-white border hairline border-l-2 border-l-[#5B21B6] rounded-sm p-6 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#5B21B6] font-medium mb-2.5">
                {t.coachingFocus.kicker}
              </p>
              <h3 className="font-serif text-[25px] md:text-[29px] leading-[1.18] text-[#1D162B] text-balance">
                {t.coachingFocus.heading}
              </h3>
              <a
                href="#kontakt"
                className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-[#5B21B6] hover:text-[#1D162B] transition-colors"
              >
                <span>{t.coachingFocus.cta}</span>
                <ArrowDownRight size={14} strokeWidth={1.7} />
              </a>
            </div>
            <div className="lg:col-span-7 space-y-3.5 text-sm md:text-[15px] leading-[1.75] text-[#4A415A]">
              {t.coachingFocus.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white border hairline rounded-sm overflow-hidden">
          <div className="px-6 py-4 border-b hairline bg-[#FAF9FC] flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-serif text-[21px] text-[#1D162B]">{t.comparisonHeading}</h3>
            <p className="text-xs text-[#79708A]">{t.comparisonSubline}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="border-b hairline text-xs text-[#79708A]">
                  <th className="py-3.5 px-6 font-medium w-[18%]" scope="col" />
                  {t.pillars.map((pillar) => (
                    <th
                      key={pillar.index}
                      className="py-3.5 px-5 font-medium text-[#1D162B] w-[27.3%]"
                      scope="col"
                    >
                      <span className="font-mono text-[#9A6F28] mr-1.5 tabular-nums">
                        {pillar.index}.
                      </span>
                      {pillar.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y hairline text-sm">
                {t.comparisonRows.map((row) => (
                  <tr key={row.label} className="hover:bg-[#FAF9FC]/70 transition-colors">
                    <th
                      scope="row"
                      className="py-3.5 px-6 text-xs font-medium text-[#79708A] whitespace-nowrap align-top"
                    >
                      {row.label}
                    </th>
                    {row.values.map((val, colIdx) => (
                      <td
                        key={`${row.label}-${colIdx}`}
                        className={`py-3.5 px-5 align-top leading-[1.55] ${
                          val.includes('30 CHF')
                            ? 'font-mono font-medium text-[#5B21B6] tabular-nums'
                            : 'text-[#3F374E]'
                        }`}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
