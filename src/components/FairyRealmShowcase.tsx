import React, { useState, useEffect } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { CONTACT_INFO, getContent, SITE_ASSETS, type CheckinEntry } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { SafeImage } from './SafeImage';

type PreviewTab = 'regeln' | 'aufgaben' | 'checkin';

const STORAGE_KEY = 'fairyrealm_preview_done_tasks_v1';

export const FairyRealmShowcase: React.FC = () => {
  const { lang } = useLanguage();
  const t = getContent(lang).fairyRealm;

  const [activeTab, setActiveTab] = useState<PreviewTab>('aufgaben');
  const [doneIds, setDoneIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore storage errors
    }
    return t.tasks.filter((task) => task.defaultDone).map((task) => task.id);
  });
  const [checkinNote, setCheckinNote] = useState('');
  const [focusIndex, setFocusIndex] = useState(0);
  const [customEntries, setCustomEntries] = useState<CheckinEntry[]>([]);
  const [copiedField, setCopiedField] = useState<'email' | 'pass' | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(doneIds));
    } catch {
      // ignore storage errors
    }
  }, [doneIds]);

  const toggleTask = (id: string) => {
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCheckinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = checkinNote.trim();
    if (!trimmed) return;
    setCustomEntries((prev) => [
      {
        id: `c-${Date.now()}`,
        date: t.checkinJustNow,
        focus: t.focusOptions[focusIndex] ?? t.focusOptions[0],
        note: trimmed,
        reply: t.checkinSavedReply,
      },
      ...prev,
    ]);
    setCheckinNote('');
  };

  const handleCopy = async (value: string, field: 'email' | 'pass') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setCopiedField(null);
    }
  };

  const allEntries = [...customEntries, ...t.entries];
  const completedCount = doneIds.length;
  const totalCount = t.tasks.length;

  return (
    <section id="fairyrealm" className="py-24 lg:py-28 border-b hairline bg-[#FAF9FC]">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs tracking-[0.14em] text-[#5B21B6] font-medium mb-3">{t.kicker}</p>
            <h2 className="font-serif text-[34px] md:text-[44px] leading-[1.12] text-[#1D162B]">
              {t.heading}
            </h2>
            <p className="mt-4 text-[15px] md:text-base leading-[1.7] text-[#584F68]">{t.intro}</p>

            <div className="mt-6">
              <a
                href={CONTACT_INFO.appUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors whitespace-nowrap"
              >
                <span>{t.openApp}</span>
                <ArrowUpRight size={15} strokeWidth={1.7} />
              </a>
            </div>

            <div className="mt-8 aspect-[16/10] w-full overflow-hidden rounded-sm border hairline bg-white p-2">
              <SafeImage
                src={SITE_ASSETS.whipSilk}
                alt={t.stillAlt}
                className="w-full h-full object-cover rounded-[2px]"
                fallbackLabel="FairyRealm"
              />
            </div>

            <div className="mt-7 pt-6 border-t hairline">
              <p className="text-xs tracking-[0.1em] text-[#584F68] font-medium mb-3">
                {t.testAccessHeading}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <button
                  type="button"
                  onClick={() => handleCopy(CONTACT_INFO.testEmail, 'email')}
                  className="flex items-center justify-between gap-2 px-4 py-2.5 bg-white border hairline rounded-sm text-left hover:border-[#5B21B6]/50 transition-colors"
                >
                  <span className="truncate">
                    <span className="text-[#79708A] block text-[11px]">{t.userLabel}</span>
                    <span className="font-mono text-xs text-[#1D162B]">
                      {CONTACT_INFO.testEmail}
                    </span>
                  </span>
                  {copiedField === 'email' ? (
                    <Check size={14} className="text-[#5B21B6] shrink-0" />
                  ) : (
                    <Copy size={14} className="text-[#79708A] shrink-0" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(CONTACT_INFO.testPass, 'pass')}
                  className="flex items-center justify-between gap-2 px-4 py-2.5 bg-white border hairline rounded-sm text-left hover:border-[#5B21B6]/50 transition-colors"
                >
                  <span className="truncate">
                    <span className="text-[#79708A] block text-[11px]">{t.passLabel}</span>
                    <span className="font-mono text-xs text-[#1D162B]">
                      {CONTACT_INFO.testPass}
                    </span>
                  </span>
                  {copiedField === 'pass' ? (
                    <Check size={14} className="text-[#5B21B6] shrink-0" />
                  ) : (
                    <Copy size={14} className="text-[#79708A] shrink-0" />
                  )}
                </button>
              </div>
              <p className="mt-2.5 text-xs text-[#79708A]">{t.copyHint}</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white border hairline-strong rounded-sm overflow-hidden">
              <div className="px-6 py-5 border-b hairline bg-[#F6F3FB] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <SafeImage
                    src={SITE_ASSETS.fairyLogo}
                    alt="FairyRealm Emblem"
                    className="w-9 h-9 object-contain mix-blend-multiply shrink-0"
                    fallbackLabel="FR"
                  />
                  <div>
                    <p className="font-display text-[17px] leading-none tracking-[0.04em] text-[#1D162B]">
                      FairyRealm
                    </p>
                    <p className="mt-1.5 text-xs text-[#584F68]">
                      {t.previewSummary(completedCount, totalCount)}
                    </p>
                  </div>
                </div>

                <div
                  className="inline-flex items-center gap-1 p-1 bg-white border hairline rounded-sm"
                  role="tablist"
                  aria-label="FairyRealm"
                >
                  {t.tabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                        activeTab === tab.id
                          ? 'bg-[#5B21B6] text-white'
                          : 'text-[#584F68] hover:text-[#1D162B]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 md:p-8 min-h-[380px]">
                {activeTab === 'regeln' && (
                  <div className="divide-y hairline">
                    {t.rules.map((rule) => (
                      <div key={rule.id} className="py-5 first:pt-0 last:pb-0 flex gap-5">
                        <span className="font-serif text-xl font-medium text-[#5B21B6] w-7 shrink-0">
                          {rule.code}.
                        </span>
                        <div>
                          <h3 className="text-[15px] font-medium text-[#1D162B]">{rule.title}</h3>
                          <p className="mt-1 text-sm leading-[1.6] text-[#584F68]">{rule.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'aufgaben' && (
                  <div>
                    <div className="mb-6">
                      <div className="flex items-center justify-between text-xs text-[#584F68] mb-2">
                        <span>{t.focusLabel}</span>
                        <span className="font-mono font-medium text-[#5B21B6] tabular-nums">
                          {Math.round((completedCount / totalCount) * 100)}%
                        </span>
                      </div>
                      <div className="h-1 w-full bg-[#EFEAF8] overflow-hidden rounded-full">
                        <div
                          className="h-full bg-[#5B21B6] transition-all duration-300"
                          style={{ width: `${(completedCount / totalCount) * 100}%` }}
                        />
                      </div>
                    </div>

                    <ul className="divide-y hairline">
                      {t.tasks.map((task) => {
                        const checked = doneIds.includes(task.id);
                        return (
                          <li key={task.id} className="py-4 first:pt-0 last:pb-0">
                            <button
                              type="button"
                              onClick={() => toggleTask(task.id)}
                              className="w-full flex items-start gap-4 text-left group"
                            >
                              <span
                                className={`mt-0.5 w-5 h-5 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                                  checked
                                    ? 'bg-[#5B21B6] border-[#5B21B6] text-white'
                                    : 'border-[#B9AECB] group-hover:border-[#5B21B6]'
                                }`}
                                aria-hidden="true"
                              >
                                {checked && <Check size={13} strokeWidth={2.2} />}
                              </span>
                              <span className="flex-1 min-w-0">
                                <span
                                  className={`block text-[15px] transition-colors ${
                                    checked
                                      ? 'line-through text-[#8B829B]'
                                      : 'text-[#1D162B] group-hover:text-[#5B21B6]'
                                  }`}
                                >
                                  {task.title}
                                </span>
                                <span className="mt-1 block text-xs text-[#79708A]">
                                  {task.cadence} · {task.due}
                                </span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {activeTab === 'checkin' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleCheckinSubmit}
                      toolname="submit_fairyrealm_preview_checkin"
                      tooldescription="Add a sample check-in note with focus mood to the interactive FairyRealm App preview on fairyrule.com."
                      className="space-y-3 pb-6 border-b hairline"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <label className="sm:col-span-1 block">
                          <span className="sr-only">{t.focusLabel}</span>
                          <select
                            name="focus"
                            value={focusIndex}
                            onChange={(e) => setFocusIndex(Number(e.target.value))}
                            className="w-full px-3 py-2.5 text-sm bg-[#FAF9FC] border hairline rounded-sm text-[#1D162B] focus:border-[#5B21B6]"
                          >
                            {t.focusOptions.map((opt, idx) => (
                              <option key={opt} value={idx}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="sm:col-span-2 block">
                          <span className="sr-only">{t.checkinPlaceholder}</span>
                          <input
                            type="text"
                            name="note"
                            value={checkinNote}
                            onChange={(e) => setCheckinNote(e.target.value)}
                            placeholder={t.checkinPlaceholder}
                            className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9FC] border hairline rounded-sm text-[#1D162B] placeholder:text-[#8B829B] focus:border-[#5B21B6]"
                          />
                        </label>
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-medium bg-[#F3EFF9] text-[#5B21B6] border hairline-strong rounded-sm hover:bg-[#5B21B6] hover:text-white transition-colors"
                      >
                        {t.checkinSubmit}
                      </button>
                    </form>

                    <div className="divide-y hairline">
                      {allEntries.slice(0, 4).map((entry) => (
                        <div key={entry.id} className="py-4 first:pt-0 last:pb-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#79708A]">
                            <span className="font-mono tabular-nums">{entry.date}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#5B21B6] font-medium">{entry.focus}</span>
                          </div>
                          <p className="mt-1.5 text-sm text-[#1D162B]">{entry.note}</p>
                          <p className="mt-1.5 text-xs text-[#584F68]">
                            {t.feedbackPrefix}: {entry.reply}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
