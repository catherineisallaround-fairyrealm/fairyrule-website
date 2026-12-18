import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Crown,
  Headphones,
  Lock,
  LogIn,
  LogOut,
  Pause,
  Play,
  ShieldCheck,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CUSTOM_AUDIO_TIERS,
  DEFAULT_STORE_SETTINGS,
  createPurchaseRequest,
  getMyMembership,
  getProtectedAudioMedia,
  getStoreSettings,
  listMyEntitlements,
  listMyPurchaseRequests,
  listPublishedAudios,
  type AudioCategory,
  type AudioEntitlementRecord,
  type AudioPrivateMedia,
  type AudioProduct,
  type MembershipRecord,
  type PaymentMethod,
  type PurchaseRequestRecord,
  type StorePaywallSettings,
} from '../services/audioVaultService';
import { AudioVaultAdmin } from './AudioVaultAdmin';

type CategoryFilter = 'all' | AudioCategory;

interface CheckoutTarget {
  kind: 'single_audio' | 'membership' | 'custom_audio';
  audio?: AudioProduct;
  title: string;
  amountChf: number;
  checkoutUrl: string;
}

const UI_COPY = {
  de: {
    kicker: 'Audio-Bibliothek & Mitgliederbereich',
    heading: 'Personalisierte Audios & Audio-Mitgliedschaft',
    intro:
      'Lass dir dein ganz persönliches Wunsch-Audio nach gemeinsamem Gespräch direkt zusenden — oder erhalte mit der FairyRule Audio-Mitgliedschaft (CHF 40 / Monat) geschützten Zugriff auf alle Aufnahmen im Mitgliederbereich.',
    signInBtn: 'Mit Google anmelden',
    signingIn: 'Anmeldung…',
    signOutBtn: 'Abmelden',
    adminOpen: 'Admin verwalten',
    adminClose: 'Admin schließen',
    singleCardKicker: 'Option 01 · Personalisiertes Einzel-Audio',
    singleCardTitle: 'Dein persönliches Wunsch-Audio — direkt zugeschickt',
    singleCardText:
      'Wir besprechen gemeinsam deine Fantasie, ich schreibe das Skript und spreche das Audio persönlich für dich ein — anschließend wird es dir diskret direkt zugeschickt. Die Kosten decken das Vorgespräch, die Vorbereitung und das fertige Audio vollständig ab.',
    customTurnaroundNotice: 'Produktionszeit: ca. 1 Monat ab Vorgespräch & Zahlungseingang',
    customAudioCta: (minutes: number, chf: number) =>
      `Personalisiertes Audio (${minutes} Min. · CHF ${chf}) anfragen`,
    customAudioContactFallback: 'Oder direkt über Kontakt anfragen',
    membershipCardKicker: 'Option 02 · Mitgliedschaft (Abo)',
    membershipCta: 'Mitgliedschaft anfragen / buchen',
    membershipActiveLabel: 'Deine Mitgliedschaft ist aktiv',
    perInterval: {
      monthly: '/ Monat',
      quarterly: '/ Quartal',
      yearly: '/ Jahr',
    },
    categories: {
      all: 'Alle',
      hypnose: 'Hypnose',
      befehle: 'Befehle',
      rituale: 'Rituale',
      entspannung: 'Entspannung',
      sonstiges: 'Sonstiges',
    },
    freeLabel: 'Kostenlose Hörprobe',
    unlockedLabel: 'Freigeschaltet',
    lockedLabel: 'Mitgliederbereich',
    includedInSub: 'In der Mitgliedschaft enthalten',
    playFull: 'Vollversion anhören',
    playPreview: 'Hörprobe',
    pause: 'Pause',
    buySingle: (chf: number) => `Einzeln kaufen · CHF ${chf}`,
    unlockViaSub: (chf: number) => `Mit Mitgliedschaft (CHF ${chf} / Monat)`,
    loginToUnlock: 'Anmelden & freischalten',
    loadingAudio: 'Geschütztes Audio wird geladen…',
    notesLabel: 'Persönlicher Hinweis',
    emptyPublic:
      'Die geschützte Audio-Bibliothek wird gerade eingerichtet. Melde dich gerne bereits an oder frage oben direkt dein personalisiertes Einzel-Audio an.',
    myRequestsTitle: 'Deine Audio- & Mitgliedschaftsanfragen',
    statusMap: {
      pending: 'In Prüfung',
      approved: 'Bestätigt / Freigeschaltet',
      declined: 'Abgelehnt',
    },
    modalTitleSingle: 'Einzel-Audio freischalten',
    modalTitleSub: 'Audio-Mitgliedschaft freischalten',
    modalTitleCustom: 'Personalisiertes Einzel-Audio anfragen',
    customModalNote:
      'Inkl. Vorgespräch zu deiner Fantasie, Skript-Vorbereitung, persönlicher Aufnahme und diskretem Direktversand an dich. Bitte plane ca. 1 Monat Produktionszeit ein.',
    openCheckoutLink: 'Direkt zum Zahlungslink öffnen',
    paymentMethodLabel: 'Gewünschte Zahlungsart',
    methods: {
      bank_transfer: 'Überweisung',
      twint: 'TWINT',
      revolut: 'Revolut',
      paypal: 'PayPal',
    },
    messageLabel: 'Kurzer Hinweis (z. B. Zahlungsreferenz oder Name)',
    messageLabelCustom: 'Erste Idee zu deiner Fantasie & bevorzugter Kontaktweg für unser Gespräch',
    messagePlaceholder:
      'Optional: z. B. per TWINT / Revolut / PayPal gesendet oder bitte um Zahlungsdaten …',
    messagePlaceholderCustom:
      'Beschreibe kurz deine gewünschte Stimmung/Fantasie und über welchen Kanal wir das Vorgespräch führen sollen …',
    submitRequest: 'Anfrage absenden',
    submittingRequest: 'Wird übermittelt…',
    requestSent:
      'Vielen Dank! Deine Anfrage wurde gespeichert. Ich melde mich persönlich bei dir bzw. schalte deinen Zugang nach Zahlungseingang frei.',
    authErrors: {
      popup_blocked:
        'Das Anmeldefenster wurde vom Browser blockiert. Bitte erlaube Pop-ups kurz für diese Seite.',
      signin_failed: 'Die Anmeldung konnte nicht abgeschlossen werden. Bitte versuche es erneut.',
      signout_failed: 'Abmeldung fehlgeschlagen.',
    },
  },
  en: {
    kicker: 'Audio Vault & Member Area',
    heading: 'Personalized Audios & Audio Membership',
    intro:
      'Commission your own personalized fantasy audio — discussed together, scripted, recorded by Cat the Fairy, and sent directly to you — or unlock the full members-only audio vault for CHF 40 / month.',
    signInBtn: 'Sign in with Google',
    signingIn: 'Signing in…',
    signOutBtn: 'Sign out',
    adminOpen: 'Manage Admin',
    adminClose: 'Close Admin',
    singleCardKicker: 'Option 01 · Personalized Single Audio',
    singleCardTitle: 'Your bespoke fantasy audio — sent directly to you',
    singleCardText:
      'We discuss your fantasy together, I write the script and record the audio personally for you, and send the finished recording discreetly to you. Pricing covers the consultation, preparation, and final audio in full.',
    customTurnaroundNotice: 'Production time: approx. 1 month from consultation & payment',
    customAudioCta: (minutes: number, chf: number) =>
      `Request personalized audio (${minutes} min · CHF ${chf})`,
    customAudioContactFallback: 'Or inquire via contact section',
    membershipCardKicker: 'Option 02 · Membership (Subscription)',
    membershipCta: 'Request / activate membership',
    membershipActiveLabel: 'Your membership is active',
    perInterval: {
      monthly: '/ month',
      quarterly: '/ quarter',
      yearly: '/ year',
    },
    categories: {
      all: 'All',
      hypnose: 'Hypnosis',
      befehle: 'Commands',
      rituale: 'Rituals',
      entspannung: 'Relaxation',
      sonstiges: 'Other',
    },
    freeLabel: 'Free preview',
    unlockedLabel: 'Unlocked',
    lockedLabel: 'Members Only',
    includedInSub: 'Included in membership',
    playFull: 'Play full audio',
    playPreview: 'Preview',
    pause: 'Pause',
    buySingle: (chf: number) => `Buy single · CHF ${chf}`,
    unlockViaSub: (chf: number) => `Unlock with membership (CHF ${chf} / mo)`,
    loginToUnlock: 'Sign in to unlock',
    loadingAudio: 'Loading protected audio…',
    notesLabel: 'Personal note',
    emptyPublic:
      'The private audio library is currently being curated. Sign in already or request your personalized single audio above.',
    myRequestsTitle: 'Your audio & membership requests',
    statusMap: {
      pending: 'Pending review',
      approved: 'Confirmed / Unlocked',
      declined: 'Declined',
    },
    modalTitleSingle: 'Unlock single audio',
    modalTitleSub: 'Activate audio membership',
    modalTitleCustom: 'Request personalized single audio',
    customModalNote:
      'Includes personal fantasy consultation, script preparation, voice recording, and discreet direct delivery to you. Please allow approx. 1 month production time.',
    openCheckoutLink: 'Open direct payment link',
    paymentMethodLabel: 'Preferred payment method',
    methods: {
      bank_transfer: 'Bank transfer',
      twint: 'TWINT',
      revolut: 'Revolut',
      paypal: 'PayPal',
    },
    messageLabel: 'Short note (e.g. payment reference or preferred contact)',
    messageLabelCustom: 'Brief idea of your fantasy & preferred channel for our discussion',
    messagePlaceholder:
      'Optional: e.g. sent via TWINT / Revolut / PayPal or please send payment details …',
    messagePlaceholderCustom:
      'Share a short outline of your desired mood/fantasy and how you prefer to discuss details …',
    submitRequest: 'Submit request',
    submittingRequest: 'Submitting…',
    requestSent:
      'Thank you! Your request has been recorded. I will reach out personally or unlock your access once payment is matched.',
    authErrors: {
      popup_blocked: 'Your browser blocked the sign-in pop-up. Please allow pop-ups for this site.',
      signin_failed: 'Sign-in could not be completed. Please try again.',
      signout_failed: 'Sign-out failed.',
    },
  },
} as const;

export const AudioVaultSection: React.FC = () => {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang];
  const { user, authReady, isAdmin, authBusy, authError, signInWithGoogle, signOut } = useAuth();

  const [storeSettings, setStoreSettings] = useState<StorePaywallSettings>(DEFAULT_STORE_SETTINGS);
  const [audios, setAudios] = useState<AudioProduct[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const [membership, setMembership] = useState<MembershipRecord | null>(null);
  const [entitlements, setEntitlements] = useState<Record<string, AudioEntitlementRecord>>({});
  const [myRequests, setMyRequests] = useState<PurchaseRequestRecord[]>([]);

  const [showAdmin, setShowAdmin] = useState(false);
  const [selectedCustomTierId, setSelectedCustomTierId] = useState<string>(
    CUSTOM_AUDIO_TIERS[1].id
  );

  // Active player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<'full' | 'preview' | null>(null);
  const [activeMedia, setActiveMedia] = useState<AudioPrivateMedia | null>(null);
  const [activeSrc, setActiveSrc] = useState<string | null>(null);
  const [loadingStreamId, setLoadingStreamId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playerError, setPlayerError] = useState<string | null>(null);

  // Checkout / Unlock request modal state
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('twint');
  const [requestNote, setRequestNote] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  const loadPublicCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [settings, published] = await Promise.all([
        getStoreSettings(),
        listPublishedAudios(),
      ]);
      setStoreSettings(settings);
      setAudios(published);
    } catch {
      // Non-fatal on initial load; defaults stay visible
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const loadMemberAccess = useCallback(async () => {
    if (!authReady || !user) {
      setMembership(null);
      setEntitlements({});
      setMyRequests([]);
      return;
    }
    try {
      const [mem, ents, reqs] = await Promise.all([
        getMyMembership(user.uid),
        listMyEntitlements(user.uid),
        listMyPurchaseRequests(user.uid),
      ]);
      setMembership(mem);
      const map: Record<string, AudioEntitlementRecord> = {};
      for (const e of ents) {
        map[e.audioId] = e;
      }
      setEntitlements(map);
      setMyRequests(reqs);
    } catch {
      // Handled gracefully
    }
  }, [authReady, user]);

  useEffect(() => {
    void loadPublicCatalog();
  }, [loadPublicCatalog]);

  useEffect(() => {
    void loadMemberAccess();
  }, [loadMemberAccess]);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadPublicCatalog(), loadMemberAccess()]);
  }, [loadPublicCatalog, loadMemberAccess]);

  const hasActiveMembership = membership?.status === 'active';

  const isAudioUnlocked = (audio: AudioProduct): boolean => {
    if (isAdmin) return true;
    if (audio.isFreePreview) return true;
    if (!user) return false;
    if (hasActiveMembership && audio.includedInMembership) return true;
    if (entitlements[audio.id]?.status === 'active') return true;
    return false;
  };

  const stopPlayback = () => {
    const el = audioRef.current;
    if (el) {
      el.pause();
    }
    setIsPlaying(false);
  };

  const handlePlay = async (audio: AudioProduct, mode: 'full' | 'preview') => {
    setPlayerError(null);
    const el = audioRef.current;

    // Toggle if same audio & mode already loaded
    if (activeAudioId === audio.id && activeMode === mode && activeSrc && el) {
      if (el.paused) {
        try {
          await el.play();
          setIsPlaying(true);
        } catch {
          setPlayerError(
            lang === 'de'
              ? 'Audio konnte nicht gestartet werden.'
              : 'Could not start audio playback.'
          );
        }
      } else {
        el.pause();
        setIsPlaying(false);
      }
      return;
    }

    stopPlayback();

    let nextUrl = '';
    let nextMedia: AudioPrivateMedia | null = null;

    if (mode === 'preview') {
      nextUrl = audio.previewAudioUrl;
    } else {
      setLoadingStreamId(audio.id);
      try {
        nextMedia = await getProtectedAudioMedia(audio.id);
        nextUrl = nextMedia?.fullAudioUrl || '';
      } catch {
        setPlayerError(
          lang === 'de'
            ? 'Zugriff verweigert oder geschützte Datei noch nicht hinterlegt.'
            : 'Access denied or protected audio URL not configured yet.'
        );
        setLoadingStreamId(null);
        return;
      } finally {
        setLoadingStreamId(null);
      }
    }

    if (!nextUrl) {
      setPlayerError(
        lang === 'de' ? 'Keine Audio-Datei hinterlegt.' : 'No audio file configured.'
      );
      return;
    }

    setActiveAudioId(audio.id);
    setActiveMode(mode);
    setActiveMedia(nextMedia);
    setActiveSrc(nextUrl);
    setCurrentTime(0);
    setDuration(0);

    window.setTimeout(async () => {
      const player = audioRef.current;
      if (!player) return;
      try {
        player.load();
        await player.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }, 50);
  };

  const openCheckoutModal = (target: CheckoutTarget) => {
    if (!user) {
      void signInWithGoogle();
      return;
    }
    setCheckoutTarget(target);
    setPaymentMethod('twint');
    setRequestNote('');
    setRequestSuccess(false);
    setRequestError(null);
  };

  const handleSubmitPurchaseRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email || !checkoutTarget) return;
    setSubmittingRequest(true);
    setRequestError(null);
    try {
      await createPurchaseRequest({
        userId: user.uid,
        userEmail: user.email,
        userName: user.displayName || '',
        kind: checkoutTarget.kind,
        audioId: checkoutTarget.audio?.id,
        itemTitle: checkoutTarget.title,
        amountChf: checkoutTarget.amountChf,
        paymentMethod,
        message: requestNote,
      });
      setRequestSuccess(true);
      await loadMemberAccess();
    } catch {
      setRequestError(
        lang === 'de'
          ? 'Anfrage konnte nicht gesendet werden. Bitte versuche es erneut.'
          : 'Could not submit request. Please try again.'
      );
    } finally {
      setSubmittingRequest(false);
    }
  };

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const whole = Math.floor(sec);
    const mins = Math.floor(whole / 60);
    const rem = whole % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const filteredAudios = audios.filter((item) =>
    categoryFilter === 'all' ? true : item.category === categoryFilter
  );

  const unlockedSingleCount = Object.values(entitlements).filter(
    (e) => e.status === 'active'
  ).length;

  const activeAudioRecord = activeAudioId
    ? audios.find((a) => a.id === activeAudioId) || null
    : null;

  const paymentNote =
    lang === 'de' ? storeSettings.paymentNoteDe : storeSettings.paymentNoteEn;

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      id="audio-bereich"
      className="py-24 lg:py-28 border-b hairline bg-[#F4F1F8]/65"
    >
      <audio
        ref={audioRef}
        src={activeSrc || undefined}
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
          setPlayerError(
            lang === 'de'
              ? 'Die Audio-Datei konnte nicht geladen werden.'
              : 'The audio stream could not be loaded.'
          );
          setIsPlaying(false);
        }}
      />

      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        {/* Header & Member Login Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b hairline">
          <div className="max-w-[640px]">
            <p className="text-xs tracking-[0.14em] uppercase text-[#5B21B6] font-medium mb-3">
              {copy.kicker}
            </p>
            <h2 className="font-serif text-[34px] md:text-[44px] leading-[1.12] text-[#1D162B] text-balance">
              {copy.heading}
            </h2>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#584F68]">{copy.intro}</p>
          </div>

          <div className="bg-white border hairline-strong rounded-sm p-4 sm:p-5 min-w-[280px] max-w-[420px] w-full lg:w-auto">
            {!authReady ? (
              <p className="text-xs text-[#79708A]">…</p>
            ) : !user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-[#584F68]">
                  <ShieldCheck size={15} className="text-[#5B21B6] shrink-0" />
                  <span>
                    {lang === 'de'
                      ? 'Geschützter Mitglieder- & Käufer-Login'
                      : 'Private member & buyer login'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  disabled={authBusy}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <LogIn size={14} strokeWidth={1.7} />
                  <span>{authBusy ? copy.signingIn : copy.signInBtn}</span>
                </button>
                {authError && (
                  <p className="text-xs text-[#B91C1C]" role="alert">
                    {copy.authErrors[authError as keyof typeof copy.authErrors] ||
                      copy.authErrors.signin_failed}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#1D162B] truncate">
                      {user.displayName || user.email}
                    </p>
                    <p className="text-[11px] text-[#79708A] truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    disabled={authBusy}
                    className="inline-flex items-center gap-1 text-xs text-[#79708A] hover:text-[#1D162B] shrink-0 cursor-pointer"
                  >
                    <LogOut size={13} />
                    <span>{copy.signOutBtn}</span>
                  </button>
                </div>

                <div className="pt-2.5 border-t hairline flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                  {hasActiveMembership ? (
                    <span className="inline-flex items-center gap-1.5 text-[#9A6F28] font-medium">
                      <Crown size={13} />
                      <span>{copy.membershipActiveLabel}</span>
                    </span>
                  ) : (
                    <span className="text-[#584F68]">
                      {lang === 'de'
                        ? `${unlockedSingleCount} Einzel-Audio${unlockedSingleCount === 1 ? '' : 's'} freigeschaltet`
                        : `${unlockedSingleCount} single audio${unlockedSingleCount === 1 ? '' : 's'} unlocked`}
                    </span>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setShowAdmin((prev) => !prev)}
                      className="px-2.5 py-1 text-[11px] font-sans font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer"
                    >
                      {showAdmin ? copy.adminClose : copy.adminOpen}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Admin Dashboard (visible only to verified Admin when toggled) */}
        {isAdmin && showAdmin && (
          <AudioVaultAdmin storeSettings={storeSettings} onDataChanged={refreshAll} />
        )}

        {/* Two Paywall Options Side-by-Side: Personalized Custom Audios & Audio Membership */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border hairline rounded-sm p-6 md:p-7 flex flex-col justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#5B21B6] font-medium">
                {copy.singleCardKicker}
              </p>
              <h3 className="mt-2 font-serif text-[25px] leading-[1.2] text-[#1D162B]">
                {copy.singleCardTitle}
              </h3>
              <p className="mt-3 text-sm leading-[1.7] text-[#584F68]">
                {copy.singleCardText}
              </p>

              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CUSTOM_AUDIO_TIERS.map((tier) => {
                  const selected = selectedCustomTierId === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedCustomTierId(tier.id)}
                      className={`p-3 text-left rounded-sm border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#F4F1F8] border-[#5B21B6]'
                          : 'bg-[#FAF9FC] border-[#1D162B]/12 hover:border-[#5B21B6]/50'
                      }`}
                    >
                      <span className="block text-[11px] font-mono text-[#584F68]">
                        {lang === 'de' ? tier.labelDe : tier.labelEn}
                      </span>
                      <span className="mt-1 block font-serif text-[20px] leading-none text-[#1D162B] tabular-nums">
                        CHF {tier.priceChf}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-xs font-medium text-[#9A6F28]">
                {copy.customTurnaroundNotice}
              </p>
            </div>

            {(() => {
              const chosenTier =
                CUSTOM_AUDIO_TIERS.find((t) => t.id === selectedCustomTierId) ||
                CUSTOM_AUDIO_TIERS[1];
              return (
                <div className="mt-6 pt-4 border-t hairline flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      openCheckoutModal({
                        kind: 'custom_audio',
                        title:
                          lang === 'de'
                            ? `Personalisiertes Audio (${chosenTier.labelDe})`
                            : `Personalized Audio (${chosenTier.labelEn})`,
                        amountChf: chosenTier.priceChf,
                        checkoutUrl: '',
                      })
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer"
                  >
                    <Headphones size={14} strokeWidth={1.6} />
                    <span>
                      {user
                        ? copy.customAudioCta(chosenTier.minutes, chosenTier.priceChf)
                        : copy.loginToUnlock}
                    </span>
                  </button>
                  <a
                    href="#kontakt"
                    className="text-xs text-[#584F68] hover:text-[#5B21B6] transition-colors"
                  >
                    {copy.customAudioContactFallback} →
                  </a>
                </div>
              );
            })()}
          </div>

          <div className="bg-white border border-[#9A6F28]/40 rounded-sm p-6 md:p-7 flex flex-col justify-between relative">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-[#9A6F28]" />
            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#9A6F28] font-medium">
                  {copy.membershipCardKicker}
                </p>
                <p className="font-serif text-[26px] leading-none text-[#1D162B] tabular-nums">
                  CHF {storeSettings.membershipPriceChf}{' '}
                  <span className="text-xs font-sans text-[#79708A]">
                    {copy.perInterval[storeSettings.membershipInterval]}
                  </span>
                </p>
              </div>
              <h3 className="mt-2 font-serif text-[25px] leading-[1.2] text-[#1D162B]">
                {storeSettings.membershipTitle}
              </h3>
              <p className="mt-3 text-sm leading-[1.7] text-[#584F68]">
                {storeSettings.membershipSubtitle}
              </p>
              <p className="mt-4 text-xs leading-relaxed text-[#79708A]">{paymentNote}</p>
            </div>

            <div className="mt-6 pt-4 border-t hairline flex flex-wrap items-center justify-between gap-3">
              {hasActiveMembership ? (
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#9A6F28]">
                  <Check size={15} />
                  <span>
                    {copy.membershipActiveLabel}
                    {membership?.validUntil ? ` (${membership.validUntil})` : ''}
                  </span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    openCheckoutModal({
                      kind: 'membership',
                      title: storeSettings.membershipTitle,
                      amountChf: storeSettings.membershipPriceChf,
                      checkoutUrl: storeSettings.membershipCheckoutUrl,
                    })
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#1D162B] text-white rounded-sm hover:bg-[#5B21B6] transition-colors cursor-pointer"
                >
                  <Crown size={14} strokeWidth={1.6} />
                  <span>{user ? copy.membershipCta : copy.loginToUnlock}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Active Integrated Audio Player Bar */}
        {activeAudioRecord && activeSrc && (
          <div className="mt-8 bg-white border border-[#5B21B6]/35 rounded-sm p-5 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#5B21B6] font-medium">
                  {activeMode === 'preview' ? copy.playPreview : copy.unlockedLabel}
                </p>
                <h4 className="font-serif text-[22px] text-[#1D162B] truncate">
                  {activeAudioRecord.title}
                </h4>
                {activeMode === 'full' && activeMedia?.notes && (
                  <p className="mt-1 text-xs text-[#584F68]">
                    <span className="font-medium text-[#1D162B]">{copy.notesLabel}:</span>{' '}
                    {activeMedia.notes}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 flex-1 md:max-w-[460px]">
                <button
                  type="button"
                  onClick={() => void handlePlay(activeAudioRecord, activeMode || 'full')}
                  className="w-11 h-11 rounded-sm bg-[#5B21B6] text-white flex items-center justify-center hover:bg-[#4C1D95] transition-colors shrink-0 cursor-pointer"
                  aria-label={isPlaying ? copy.pause : copy.playFull}
                >
                  {isPlaying ? (
                    <Pause size={17} strokeWidth={1.8} />
                  ) : (
                    <Play size={17} strokeWidth={1.8} className="translate-x-[1px]" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    step={0.5}
                    value={currentTime}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      if (audioRef.current) audioRef.current.currentTime = next;
                      setCurrentTime(next);
                    }}
                    disabled={duration === 0}
                    className="w-full h-1.5 accent-[#5B21B6] cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, #5B21B6 ${progressPercent}%, #EAE4F5 ${progressPercent}%)`,
                    }}
                  />
                  <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-[#79708A] tabular-nums">
                    <span>{formatTime(currentTime)}</span>
                    <span>{duration > 0 ? formatTime(duration) : '--:--'}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!audioRef.current) return;
                    audioRef.current.muted = !audioRef.current.muted;
                    setIsMuted(audioRef.current.muted);
                  }}
                  className="w-9 h-9 rounded-sm border hairline flex items-center justify-center text-[#584F68] hover:text-[#1D162B] shrink-0 cursor-pointer"
                  aria-label="Ton umschalten"
                >
                  {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
              </div>
            </div>
            {playerError && (
              <p className="mt-3 text-xs text-[#B91C1C]" role="alert">
                {playerError}
              </p>
            )}
          </div>
        )}

        {/* Category Filters */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border hairline rounded-sm">
            {(['all', 'hypnose', 'befehle', 'rituale', 'entspannung', 'sonstiges'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[#5B21B6] text-white'
                      : 'text-[#584F68] hover:text-[#1D162B]'
                  }`}
                >
                  {copy.categories[cat]}
                </button>
              )
            )}
          </div>

          {isAdmin && audios.length === 0 && !showAdmin && (
            <button
              type="button"
              onClick={() => setShowAdmin(true)}
              className="text-xs font-medium text-[#5B21B6] hover:underline cursor-pointer"
            >
              Admin öffnen &amp; erste Audios anlegen →
            </button>
          )}
        </div>

        {/* Audio Catalog Cards */}
        <div className="mt-6">
          {catalogLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-white border hairline rounded-sm p-6 h-56 animate-pulse"
                />
              ))}
            </div>
          ) : filteredAudios.length === 0 ? (
            <div className="bg-white border hairline rounded-sm p-10 text-center">
              <Headphones size={22} className="mx-auto text-[#5B21B6] mb-3" strokeWidth={1.5} />
              <p className="text-sm text-[#584F68] max-w-[52ch] mx-auto">{copy.emptyPublic}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAudios.map((audio) => {
                const unlocked = isAudioUnlocked(audio);
                const isThisPlayingFull =
                  activeAudioId === audio.id && activeMode === 'full' && isPlaying;
                const isThisPlayingPreview =
                  activeAudioId === audio.id && activeMode === 'preview' && isPlaying;
                const isLoadingThis = loadingStreamId === audio.id;

                return (
                  <article
                    key={audio.id}
                    className="bg-white border hairline rounded-sm p-6 flex flex-col justify-between transition-colors hover:border-[#5B21B6]/35"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="text-[#79708A]">
                          {copy.categories[audio.category]} · {audio.durationLabel}
                        </span>
                        {audio.isFreePreview ? (
                          <span className="text-[#5B21B6] font-medium">{copy.freeLabel}</span>
                        ) : unlocked ? (
                          <span className="inline-flex items-center gap-1 text-[#5B21B6] font-medium">
                            <Unlock size={11} />
                            <span>{copy.unlockedLabel}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#79708A]">
                            <Lock size={11} />
                            <span>{copy.lockedLabel}</span>
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 font-serif text-[23px] leading-[1.2] text-[#1D162B]">
                        {audio.title}
                      </h3>
                      {audio.subtitle && (
                        <p className="mt-1 text-xs italic text-[#79708A]">{audio.subtitle}</p>
                      )}
                      <p className="mt-3 text-sm leading-[1.65] text-[#584F68]">
                        {audio.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t hairline space-y-2.5">
                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => void handlePlay(audio, 'full')}
                          disabled={isLoadingThis}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isLoadingThis ? (
                            <span>{copy.loadingAudio}</span>
                          ) : isThisPlayingFull ? (
                            <>
                              <Pause size={14} />
                              <span>{copy.pause}</span>
                            </>
                          ) : (
                            <>
                              <Play size={14} />
                              <span>{copy.playFull}</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            {audio.priceChf > 0 ? (
                              <span className="font-serif text-[21px] text-[#1D162B] tabular-nums">
                                CHF {audio.priceChf}
                              </span>
                            ) : (
                              <span className="text-xs font-medium text-[#9A6F28]">
                                {copy.includedInSub}
                              </span>
                            )}
                            {audio.priceChf > 0 && audio.includedInMembership && (
                              <span className="text-[11px] text-[#9A6F28] font-medium">
                                {copy.includedInSub}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {audio.priceChf > 0 ? (
                              <button
                                type="button"
                                onClick={() =>
                                  openCheckoutModal({
                                    kind: 'single_audio',
                                    audio,
                                    title: audio.title,
                                    amountChf: audio.priceChf,
                                    checkoutUrl: audio.checkoutUrl,
                                  })
                                }
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#1D162B] text-white rounded-sm hover:bg-[#5B21B6] transition-colors cursor-pointer"
                              >
                                <Lock size={12} />
                                <span>
                                  {user ? copy.buySingle(audio.priceChf) : copy.loginToUnlock}
                                </span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  openCheckoutModal({
                                    kind: 'membership',
                                    title: storeSettings.membershipTitle,
                                    amountChf: storeSettings.membershipPriceChf,
                                    checkoutUrl: storeSettings.membershipCheckoutUrl,
                                  })
                                }
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[#1D162B] text-white rounded-sm hover:bg-[#5B21B6] transition-colors cursor-pointer"
                              >
                                <Crown size={12} />
                                <span>
                                  {user
                                    ? copy.unlockViaSub(storeSettings.membershipPriceChf)
                                    : copy.loginToUnlock}
                                </span>
                              </button>
                            )}

                            {audio.previewAudioUrl && (
                              <button
                                type="button"
                                onClick={() => void handlePlay(audio, 'preview')}
                                className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium bg-white text-[#1D162B] border hairline-strong rounded-sm hover:border-[#5B21B6] hover:text-[#5B21B6] transition-colors cursor-pointer"
                              >
                                {isThisPlayingPreview ? (
                                  <>
                                    <Pause size={12} />
                                    <span>{copy.pause}</span>
                                  </>
                                ) : (
                                  <>
                                    <Play size={12} />
                                    <span>{copy.playPreview}</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Logged-in member's own purchase/unlock requests */}
        {user && myRequests.length > 0 && (
          <div className="mt-10 bg-white border hairline rounded-sm p-5 md:p-6">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#5B21B6] font-medium mb-3">
              {copy.myRequestsTitle}
            </p>
            <div className="divide-y divide-[#1D162B]/10">
              {myRequests.map((req) => (
                <div
                  key={req.id}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-[#1D162B]">{req.itemTitle}</span>
                    <span className="text-[#79708A] ml-2 font-mono">CHF {req.amountChf}</span>
                  </div>
                  <span
                    className={`font-mono ${
                      req.status === 'approved'
                        ? 'text-[#5B21B6] font-medium'
                        : req.status === 'pending'
                          ? 'text-[#9A6F28]'
                          : 'text-[#79708A]'
                    }`}
                  >
                    {copy.statusMap[req.status]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Purchase & Unlock Modal */}
      {checkoutTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D162B]/45 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setCheckoutTarget(null)}
        >
          <div
            className="w-full max-w-[540px] bg-white border hairline-strong rounded-sm p-6 md:p-8 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b hairline">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#5B21B6] font-medium">
                  {checkoutTarget.kind === 'membership'
                    ? copy.modalTitleSub
                    : checkoutTarget.kind === 'custom_audio'
                      ? copy.modalTitleCustom
                      : copy.modalTitleSingle}
                </p>
                <h3 className="font-serif text-[26px] leading-tight text-[#1D162B] mt-1">
                  {checkoutTarget.title}
                </h3>
                <p className="mt-1 font-mono text-sm text-[#584F68]">
                  CHF {checkoutTarget.amountChf}
                  {checkoutTarget.kind === 'membership'
                    ? ` ${copy.perInterval[storeSettings.membershipInterval]}`
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutTarget(null)}
                className="w-9 h-9 rounded-sm border hairline flex items-center justify-center text-[#584F68] hover:text-[#1D162B] cursor-pointer"
                aria-label="Schließen"
              >
                <X size={16} />
              </button>
            </div>

            {requestSuccess ? (
              <div className="py-6 space-y-4">
                <div className="p-4 bg-[#F4F1F8] border border-[#5B21B6]/25 rounded-sm text-sm text-[#1D162B] leading-relaxed">
                  {copy.requestSent}
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutTarget(null)}
                  className="px-5 py-2.5 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] cursor-pointer"
                >
                  OK
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitPurchaseRequest} className="mt-5 space-y-5">
                {checkoutTarget.kind === 'custom_audio' && (
                  <p className="text-xs leading-relaxed text-[#1D162B] bg-[#F4F1F8] border border-[#5B21B6]/20 p-3.5 rounded-sm">
                    {copy.customModalNote}
                  </p>
                )}

                {paymentNote && (
                  <p className="text-xs leading-relaxed text-[#584F68] bg-[#FAF9FC] border hairline p-3.5 rounded-sm">
                    {paymentNote}
                  </p>
                )}

                {checkoutTarget.checkoutUrl && (
                  <a
                    href={checkoutTarget.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-medium bg-[#9A6F28] text-white rounded-sm hover:bg-[#825D20] transition-colors"
                  >
                    <span>{copy.openCheckoutLink}</span>
                    <ArrowUpRight size={14} />
                  </a>
                )}

                <label className="block">
                  <span className="text-xs font-medium text-[#1D162B]">
                    {copy.paymentMethodLabel}
                  </span>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                  >
                    {(Object.entries(copy.methods) as [PaymentMethod, string][]).map(
                      ([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#1D162B]">
                    {checkoutTarget.kind === 'custom_audio'
                      ? copy.messageLabelCustom
                      : copy.messageLabel}
                  </span>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={requestNote}
                    onChange={(e) => setRequestNote(e.target.value)}
                    placeholder={
                      checkoutTarget.kind === 'custom_audio'
                        ? copy.messagePlaceholderCustom
                        : copy.messagePlaceholder
                    }
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                  />
                </label>

                {requestError && (
                  <p className="text-xs text-[#B91C1C]" role="alert">
                    {requestError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2 border-t hairline">
                  <button
                    type="button"
                    onClick={() => setCheckoutTarget(null)}
                    className="px-4 py-2 text-xs text-[#584F68] hover:text-[#1D162B] cursor-pointer"
                  >
                    {lang === 'de' ? 'Abbrechen' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={submittingRequest}
                    className="px-5 py-2.5 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {submittingRequest ? copy.submittingRequest : copy.submitRequest}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
