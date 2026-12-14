import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { getContent } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';

export const ProcessSection: React.FC = () => {
  const { lang } = useLanguage();
  const t = getContent(lang).process;

  const [openFaqId, setOpenFaqId] = useState<string | null>('f1');

  return (
    <section id="ablauf" className="py-24 lg:py-28 border-b hairline bg-[#F4F1F8]">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="max-w-[660px] mb-16">
          <p className="text-xs tracking-[0.14em] text-[#5B21B6] font-medium mb-3">{t.kicker}</p>
          <h2 className="font-serif text-[34px] md:text-[44px] leading-[1.12] text-[#1D162B]">
            {t.heading}
          </h2>
          <p className="mt-4 text-[15px] md:text-base leading-[1.7] text-[#584F68]">{t.intro}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 pb-20 border-b hairline">
          {t.steps.map((step) => (
            <div key={step.index} className="bg-white border hairline rounded-sm p-7 flex flex-col">
              <span className="font-mono text-xs font-medium text-[#9A6F28] tabular-nums mb-4">
                {step.index}.
              </span>
              <h3 className="font-serif text-[25px] leading-[1.2] text-[#1D162B]">{step.title}</h3>
              <p className="mt-3 text-sm leading-[1.7] text-[#584F68]">{step.description}</p>
            </div>
          ))}
        </div>

        <div className="pt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4">
            <p className="text-xs tracking-[0.14em] text-[#5B21B6] font-medium mb-3">
              {t.faqKicker}
            </p>
            <h3 className="font-serif text-[28px] md:text-[34px] leading-[1.18] text-[#1D162B]">
              {t.faqHeading}
            </h3>
          </div>

          <div className="lg:col-span-8 bg-white border hairline rounded-sm px-6 md:px-8 divide-y hairline">
            {t.faqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="w-full py-5 flex items-center justify-between gap-6 text-left group"
                  >
                    <span className="text-[15px] md:text-base font-medium text-[#1D162B] group-hover:text-[#5B21B6] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      size={18}
                      strokeWidth={1.5}
                      className={`text-[#79708A] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#5B21B6]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-6 pr-8 text-sm leading-[1.75] text-[#584F68]">{item.answer}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
