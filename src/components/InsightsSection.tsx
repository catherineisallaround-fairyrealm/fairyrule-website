import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, ArrowUpRight, Volume2, VolumeX, X } from 'lucide-react';
import { getContent, SITE_ASSETS, type InsightCategory } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import { SafeImage } from './SafeImage';

export const InsightsSection: React.FC = () => {
  const { lang } = useLanguage();
  const t = getContent(lang).insights;

  const [filter, setFilter] = useState<InsightCategory>('alle');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticleId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError(null);

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setAudioError(t.audioPlayError);
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setIsMuted(audio.muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextTime = Number(e.target.value);
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const filteredItems = t.items.filter((item) =>
    filter === 'alle' ? true : item.category === filter
  );
  const activeArticle = activeArticleId
    ? t.items.find((item) => item.id === activeArticleId) ?? null
    : null;

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const whole = Math.floor(sec);
    const mins = Math.floor(whole / 60);
    const rem = whole % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section id="einblicke" className="py-24 lg:py-28 border-b hairline bg-[#FAF9FC]">
      <audio
        ref={audioRef}
        src={SITE_ASSETS.derErsteBefehlAudio}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onError={() => {
          setAudioError(t.audioLoadError);
          setIsPlaying(false);
        }}
      />

      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
          <div className="max-w-[600px]">
            <p className="text-xs tracking-[0.14em] text-[#5B21B6] font-medium mb-3">{t.kicker}</p>
            <h2 className="font-serif text-[34px] md:text-[44px] leading-[1.12] text-[#1D162B]">
              {t.heading}
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#584F68]">{t.intro}</p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-white border hairline rounded-sm self-start md:self-auto"
            role="tablist"
            aria-label={t.filterAria}
          >
            {t.filters.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[#5B21B6] text-white'
                    : 'text-[#584F68] hover:text-[#1D162B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border hairline-strong rounded-sm p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-sm border hairline bg-[#FAF9FC] p-1.5 flex items-center justify-center shrink-0">
                  <SafeImage
                    src={SITE_ASSETS.fairyLogo}
                    alt="Der erste Befehl Cover"
                    className="w-full h-full object-contain mix-blend-multiply"
                    fallbackLabel="FR"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] tracking-[0.12em] font-medium text-[#5B21B6]">
                    {t.audioBadge}
                  </p>
                  <h3 className="font-serif text-[23px] leading-tight text-[#1D162B] truncate">
                    {t.audioTitle}
                  </h3>
                  <p className="text-xs text-[#79708A]">{t.audioSubline}</p>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-11 h-11 rounded-sm bg-[#5B21B6] text-white flex items-center justify-center hover:bg-[#4C1D95] transition-colors shrink-0"
                  aria-label={isPlaying ? t.audioPauseAria : t.audioPlayAria}
                >
                  {isPlaying ? (
                    <Pause size={17} strokeWidth={1.8} />
                  ) : (
                    <Play size={17} strokeWidth={1.8} className="translate-x-[1px]" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <label className="block">
                    <span className="sr-only">{t.audioSeekLabel}</span>
                    <input
                      type="range"
                      min={0}
                      max={duration || 100}
                      step={0.5}
                      value={currentTime}
                      onChange={handleSeek}
                      disabled={duration === 0}
                      className="w-full h-1.5 accent-[#5B21B6] cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #5B21B6 ${progressPercent}%, #EAE4F5 ${progressPercent}%)`,
                      }}
                    />
                  </label>
                  <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-[#79708A] tabular-nums">
                    <span>{formatTime(currentTime)}</span>
                    <span>{duration > 0 ? formatTime(duration) : '--:--'}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleMute}
                  className="w-9 h-9 rounded-sm border hairline flex items-center justify-center text-[#584F68] hover:text-[#1D162B] hover:border-[#5B21B6] transition-colors shrink-0"
                  aria-label={isMuted ? t.audioUnmuteAria : t.audioMuteAria}
                >
                  {isMuted ? (
                    <VolumeX size={16} strokeWidth={1.6} />
                  ) : (
                    <Volume2 size={16} strokeWidth={1.6} />
                  )}
                </button>
              </div>

              {audioError && (
                <p className="mt-3 text-xs text-[#B91C1C]" role="alert">
                  {audioError}
                </p>
              )}
            </div>

            <div className="aspect-[4/3] w-full overflow-hidden rounded-sm border hairline bg-white p-2">
              <SafeImage
                src={SITE_ASSETS.blogShrine}
                alt={t.blogImageAlt}
                className="w-full h-full object-cover rounded-[2px]"
                fallbackLabel="Audio & Blog"
              />
            </div>
          </div>

          <div className="lg:col-span-8 divide-y hairline border-t border-b hairline">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div className="max-w-[56ch]">
                  <p className="text-xs text-[#79708A] mb-2">{item.meta}</p>
                  <h3 className="font-serif text-[25px] leading-[1.2] text-[#1D162B]">
                    {item.title}
                    {item.subtitle ? (
                      <span className="text-[#584F68] italic font-normal"> — {item.subtitle}</span>
                    ) : null}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.65] text-[#584F68]">{item.excerpt}</p>
                </div>

                <div className="shrink-0">
                  {item.category === 'audio' ? (
                    <button
                      type="button"
                      onClick={togglePlay}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 ${
                        isPlaying
                          ? 'bg-[#5B21B6] text-white border-[#5B21B6]'
                          : 'bg-white text-[#1D162B] hairline-strong hover:border-[#5B21B6] hover:text-[#5B21B6]'
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Pause size={14} strokeWidth={1.8} />
                          <span>{t.pauseLabel}</span>
                        </>
                      ) : (
                        <>
                          <Play size={14} strokeWidth={1.8} />
                          <span>{t.listenLabel}</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveArticleId(item.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-sm bg-white text-[#1D162B] border hairline-strong hover:border-[#5B21B6] hover:text-[#5B21B6] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>{t.readLabel}</span>
                      <ArrowUpRight size={14} strokeWidth={1.6} />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D162B]/45 backdrop-blur-sm p-4 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          onClick={() => setActiveArticleId(null)}
        >
          <div
            className="w-full max-w-[680px] max-h-[85vh] overflow-y-auto bg-white border hairline-strong rounded-sm p-7 md:p-10 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-6 border-b hairline">
              <div>
                <p className="text-xs font-medium text-[#5B21B6] mb-2">{activeArticle.meta}</p>
                <h3
                  id="article-modal-title"
                  className="font-serif text-[28px] md:text-[34px] leading-[1.15] text-[#1D162B]"
                >
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticleId(null)}
                className="w-10 h-10 rounded-sm border hairline flex items-center justify-center text-[#584F68] hover:text-[#1D162B] hover:border-[#5B21B6] transition-colors shrink-0"
                aria-label={t.modalCloseAria}
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-7 space-y-5 text-[15px] leading-[1.8] text-[#3F374E]">
              {activeArticle.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="mt-10 pt-6 border-t hairline flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[#79708A]">{t.modalFooterText}</p>
              <a
                href="#kontakt"
                onClick={() => setActiveArticleId(null)}
                className="px-5 py-2.5 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors whitespace-nowrap"
              >
                {t.modalCta}
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
