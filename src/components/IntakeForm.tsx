import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, Mail, Send } from 'lucide-react';
import { CONTACT_INFO } from '../data/content';
import { useLanguage, type Language } from '../i18n/LanguageContext';

interface OptionItem {
  value: string;
  de: string;
  en: string;
}

interface FormState {
  name: string;
  email: string;
  age: string;
  location: string;
  languagePref: string;
  contactMethods: string[];
  contactDetails: string;
  discretion: string;
  lookingFor: string[];
  goals: string;
  lifeAreas: string[];
  experience: string;
  interests: string[];
  interestsOther: string;
  explore: string;
  hardLimits: string;
  budget: string;
  duration: string;
  dailyTime: string;
  feedbackFrequency: string;
  anythingElse: string;
  foundVia: string;
  confirmAge18: boolean;
  confirmHonest: boolean;
  confirmOnlineOnly: boolean;
  confirmConfidential: boolean;
  website: string; // hidden honeypot
}

const INITIAL_STATE: FormState = {
  name: '',
  email: '',
  age: '',
  location: '',
  languagePref: '',
  contactMethods: [],
  contactDetails: '',
  discretion: '',
  lookingFor: [],
  goals: '',
  lifeAreas: [],
  experience: '',
  interests: [],
  interestsOther: '',
  explore: '',
  hardLimits: '',
  budget: '',
  duration: '',
  dailyTime: '',
  feedbackFrequency: '',
  anythingElse: '',
  foundVia: '',
  confirmAge18: false,
  confirmHonest: false,
  confirmOnlineOnly: false,
  confirmConfidential: false,
  website: '',
};

const LANGUAGE_OPTIONS: OptionItem[] = [
  { value: 'Deutsch', de: 'Deutsch', en: 'German' },
  { value: 'Englisch', de: 'Englisch', en: 'English' },
  { value: 'Beide', de: 'Beide', en: 'Both' },
];

const CONTACT_METHOD_OPTIONS: OptionItem[] = [
  { value: 'E-Mail', de: 'E-Mail', en: 'Email' },
  { value: 'WhatsApp', de: 'WhatsApp', en: 'WhatsApp' },
  { value: 'Telegram', de: 'Telegram', en: 'Telegram' },
  { value: 'TeleGuard', de: 'TeleGuard', en: 'TeleGuard' },
  { value: 'Threema', de: 'Threema', en: 'Threema' },
  { value: 'Signal', de: 'Signal', en: 'Signal' },
  { value: 'SMS', de: 'SMS', en: 'SMS' },
  { value: 'Telefon', de: 'Telefon', en: 'Phone' },
];

const DISCRETION_OPTIONS: OptionItem[] = [
  {
    value: 'Sehr wichtig, neutrale Nachrichten',
    de: 'Sehr wichtig, neutrale Nachrichten',
    en: 'Very important, neutral messages',
  },
  {
    value: 'Nur zu bestimmten Zeiten',
    de: 'Nur zu bestimmten Zeiten',
    en: 'Certain times only',
  },
  {
    value: 'Normale Kontaktaufnahme',
    de: 'Normale Kontaktaufnahme',
    en: 'Normal contact',
  },
];

const LOOKING_FOR_OPTIONS: OptionItem[] = [
  { value: 'Führung und Kontrolle', de: 'Führung und Kontrolle', en: 'Guidance and control' },
  { value: 'Regeln und Disziplin', de: 'Regeln und Disziplin', en: 'Rules and discipline' },
  { value: 'Persönliche Entwicklung', de: 'Persönliche Entwicklung', en: 'Personal development' },
  { value: 'BDSM und Submission', de: 'BDSM und Submission', en: 'BDSM and Submission' },
  { value: 'Lust und Sexualität', de: 'Lust und Sexualität', en: 'Pleasure and sexuality' },
  { value: 'Motivation und Routinen', de: 'Motivation und Routinen', en: 'Motivation and routines' },
];

const LIFE_AREA_OPTIONS: OptionItem[] = [
  { value: 'Alltag', de: 'Alltag', en: 'Daily life' },
  { value: 'Arbeit', de: 'Arbeit', en: 'Work' },
  { value: 'Gesundheit', de: 'Gesundheit', en: 'Health' },
  { value: 'Ernährung', de: 'Ernährung', en: 'Nutrition' },
  { value: 'Beziehungen', de: 'Beziehungen', en: 'Relationships' },
  { value: 'Sexualität', de: 'Sexualität', en: 'Sexuality' },
  { value: 'BDSM', de: 'BDSM', en: 'BDSM' },
  { value: 'Finanzen', de: 'Finanzen', en: 'Finances' },
];

const EXPERIENCE_OPTIONS: OptionItem[] = [
  { value: 'Keine', de: 'Keine', en: 'None' },
  { value: 'Erste Erfahrungen', de: 'Erste Erfahrungen', en: 'Some' },
  { value: 'Mehrere Jahre', de: 'Mehrere Jahre', en: 'Several years' },
  { value: 'Umfangreich', de: 'Umfangreich', en: 'Extensive' },
];

const INTEREST_OPTIONS: OptionItem[] = [
  { value: 'Kontrolle', de: 'Kontrolle', en: 'Control' },
  { value: 'Regeln', de: 'Regeln', en: 'Rules' },
  { value: 'Gehorsam', de: 'Gehorsam', en: 'Obedience' },
  { value: 'Disziplin', de: 'Disziplin', en: 'Discipline' },
  { value: 'Aufgaben', de: 'Aufgaben', en: 'Tasks' },
  { value: 'Rituale', de: 'Rituale', en: 'Rituals' },
  { value: 'Mentale Kontrolle', de: 'Mentale Kontrolle', en: 'Mental control' },
  { value: 'Orgasmuskontrolle', de: 'Orgasmuskontrolle', en: 'Orgasm control' },
  { value: 'Keuschheit', de: 'Keuschheit', en: 'Chastity' },
  { value: 'Fesselung', de: 'Fesselung', en: 'Bondage' },
  { value: 'Spanking', de: 'Spanking', en: 'Spanking' },
  { value: 'Schmerz', de: 'Schmerz', en: 'Pain' },
  { value: 'Rollenspiele', de: 'Rollenspiele', en: 'Roleplay' },
  { value: 'Fetische', de: 'Fetische', en: 'Fetishes' },
  { value: 'Hypnose', de: 'Hypnose', en: 'Hypnosis' },
  { value: 'Tease and Denial', de: 'Tease and Denial', en: 'Tease and Denial' },
  { value: 'Sinnliche Kontrolle', de: 'Sinnliche Kontrolle', en: 'Sensual control' },
  { value: 'Andere', de: 'Andere', en: 'Other' },
];

const BUDGET_OPTIONS: OptionItem[] = [
  { value: 'CHF 150–250', de: 'CHF 150–250', en: 'CHF 150–250' },
  { value: 'CHF 250–400', de: 'CHF 250–400', en: 'CHF 250–400' },
  { value: 'CHF 400–600', de: 'CHF 400–600', en: 'CHF 400–600' },
  { value: 'CHF 600–800', de: 'CHF 600–800', en: 'CHF 600–800' },
  { value: 'CHF 800–1’000', de: 'CHF 800–1’000', en: 'CHF 800–1,000' },
  { value: 'Über CHF 1’000', de: 'Über CHF 1’000', en: 'More than CHF 1,000' },
];

const DURATION_OPTIONS: OptionItem[] = [
  { value: '3 Monate', de: '3 Monate', en: '3 months' },
  { value: '6 Monate', de: '6 Monate', en: '6 months' },
  { value: '9 Monate', de: '9 Monate', en: '9 months' },
  { value: '12 Monate', de: '12 Monate', en: '12 months' },
];

const DAILY_TIME_OPTIONS: OptionItem[] = [
  { value: 'Unter 15 Min.', de: 'Unter 15 Min.', en: 'Under 15 min.' },
  { value: '15–30 Min.', de: '15–30 Min.', en: '15–30 min.' },
  { value: '30–60 Min.', de: '30–60 Min.', en: '30–60 min.' },
  { value: 'Über 1 Std.', de: 'Über 1 Std.', en: 'Over 1 hour' },
];

const FEEDBACK_OPTIONS: OptionItem[] = [
  { value: 'Täglich', de: 'Täglich', en: 'Daily' },
  { value: 'Mehrmals wöchentlich', de: 'Mehrmals wöchentlich', en: 'Several times a week' },
  { value: 'Wöchentlich', de: 'Wöchentlich', en: 'Weekly' },
  { value: 'Nach Bedarf', de: 'Nach Bedarf', en: 'As needed' },
];

const FOUND_VIA_OPTIONS: OptionItem[] = [
  { value: 'Suche', de: 'Suche', en: 'Search' },
  { value: 'Empfehlung', de: 'Empfehlung', en: 'Recommendation' },
  { value: 'Social Media', de: 'Social Media', en: 'Social Media' },
  { value: 'Inserat', de: 'Inserat', en: 'Advertisement' },
  { value: 'Andere', de: 'Andere', en: 'Other' },
];

const STEPS = [
  { id: 0, num: '01', de: 'Angaben', en: 'Personal', fullDe: '1. Persönliche Angaben', fullEn: '1. Personal Information' },
  { id: 1, num: '02', de: 'Kontakt', en: 'Contact', fullDe: '2. Kontakt', fullEn: '2. Contact' },
  { id: 2, num: '03', de: 'Wünsche', en: 'Goals', fullDe: '3. Wünsche und Ziele', fullEn: '3. Expectations & Goals' },
  { id: 3, num: '04', de: 'BDSM', en: 'BDSM', fullDe: '4. BDSM, Vorlieben und Grenzen', fullEn: '4. BDSM, Preferences & Limits' },
  { id: 4, num: '05', de: 'Budget', en: 'Budget', fullDe: '5. Zusammenarbeit und Budget', fullEn: '5. Cooperation & Budget' },
  { id: 5, num: '06', de: 'Abschluss', en: 'Final', fullDe: '6. Abschluss', fullEn: '6. Final Questions' },
];

function optLabel(opt: OptionItem, lang: Language): string {
  return lang === 'en' ? opt.en : opt.de;
}

function buildPlainSummary(form: FormState): string {
  const dash = '—';
  const join = (arr: string[]) => (arr.length > 0 ? arr.join(', ') : dash);
  const interests = [
    ...form.interests,
    ...(form.interestsOther.trim() ? [`Andere: ${form.interestsOther.trim()}`] : []),
  ];

  return [
    'FAIRYRULE — Persönliches Profil & Vorlieben',
    '',
    '1. Persönliche Angaben',
    `1. Name / Pseudonym: ${form.name.trim() || dash}`,
    `2. E-Mail & Alter: ${form.email.trim() || dash} | Alter: ${form.age.trim() || dash}`,
    `3. Wohnort und Land: ${form.location.trim() || dash}`,
    `4. Sprache: ${form.languagePref || dash}`,
    '',
    '2. Kontakt',
    `5. Bevorzugte Kontaktwege: ${join(form.contactMethods)}`,
    `6. Kontaktdaten & Zeiten: ${form.contactDetails.trim() || dash}`,
    `7. Diskretion: ${form.discretion || dash}`,
    '',
    '3. Wünsche und Ziele',
    `8. Was suchst Du bei Fairyrule?: ${join(form.lookingFor)}`,
    `9. Ziele und Erwartungen: ${form.goals.trim() || dash}`,
    `10. Lebensbereiche: ${join(form.lifeAreas)}`,
    '',
    '4. BDSM, Vorlieben und Grenzen',
    `11. BDSM Erfahrung: ${form.experience || dash}`,
    `12. Interessen: ${join(interests)}`,
    `13. Was möchtest Du erkunden?: ${form.explore.trim() || dash}`,
    `14. Absolute Tabus und Grenzen: ${form.hardLimits.trim() || dash}`,
    '',
    '5. Zusammenarbeit und Budget',
    `15. Monatliches Budget: ${form.budget || dash}`,
    `16. Gewünschte Dauer: ${form.duration || dash}`,
    `17. Täglicher Zeitaufwand: ${form.dailyTime || dash}`,
    `18. Gewünschte Rückmeldungen: ${form.feedbackFrequency || dash}`,
    '',
    '6. Abschluss',
    `19. Was sollte ich sonst wissen?: ${form.anythingElse.trim() || dash}`,
    `20. Wie hast Du Fairyrule gefunden?: ${form.foundVia || dash}`,
    '21. Bestätigung: 18+, ehrliche Angaben, reines Onlineangebot ohne Treffen/Videos, vertrauliche Verarbeitung bestätigt.',
  ].join('\n');
}

export const IntakeForm: React.FC = () => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const formTopRef = useRef<HTMLDivElement | null>(null);

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showMailtoFallback, setShowMailtoFallback] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const toggleMulti = (
    field: 'contactMethods' | 'lookingFor' | 'lifeAreas' | 'interests',
    value: string
  ) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((v) => v !== value) : [...prev[field], value],
      };
    });
  };

  const mailtoHref = useMemo(() => {
    const subject = `FairyRule Profil-Anfrage: ${form.name.trim() || 'Neu'}`;
    const body = buildPlainSummary(form);
    return `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [form]);

  const scrollFormTop = () => {
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const validateStep1 = (): string | null => {
    if (!form.name.trim()) {
      return isEn
        ? 'Please enter your name or pseudonym (Question 1).'
        : 'Bitte gib Deinen Namen oder ein Pseudonym an (Frage 1).';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      return isEn
        ? 'Please enter a valid email address (Question 2).'
        : 'Bitte gib eine gültige E-Mail-Adresse an (Frage 2).';
    }
    if (!form.age.trim()) {
      return isEn ? 'Please enter your age (Question 2).' : 'Bitte gib Dein Alter an (Frage 2).';
    }
    const parsedAge = Number.parseInt(form.age.trim(), 10);
    if (!Number.isNaN(parsedAge) && parsedAge < 18) {
      return isEn
        ? 'This service is strictly for adults aged 18 and over.'
        : 'Dieses Angebot richtet sich ausschließlich an volljährige Personen (18+).';
    }
    return null;
  };

  const goNext = () => {
    setErrorMessage(null);
    if (step === 0) {
      const err = validateStep1();
      if (err) {
        setErrorMessage(err);
        return;
      }
    }
    setStep((prev) => Math.min(STEPS.length - 1, prev + 1));
    scrollFormTop();
  };

  const goPrev = () => {
    setErrorMessage(null);
    setStep((prev) => Math.max(0, prev - 1));
    scrollFormTop();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      goNext();
      return;
    }

    setErrorMessage(null);
    setShowMailtoFallback(false);

    const step1Err = validateStep1();
    if (step1Err) {
      setStep(0);
      setErrorMessage(step1Err);
      scrollFormTop();
      return;
    }

    if (
      !form.confirmAge18 ||
      !form.confirmHonest ||
      !form.confirmOnlineOnly ||
      !form.confirmConfidential
    ) {
      setStep(5);
      setErrorMessage(
        isEn
          ? 'Please confirm all four required statements in Question 21.'
          : 'Bitte bestätige alle vier Pflichtangaben bei Frage 21.'
      );
      return;
    }

    // Honeypot check against spam bots
    if (form.website.trim().length > 0) {
      setSubmitted(true);
      scrollFormTop();
      return;
    }

    setSubmitting(true);
    try {
      const publicWeb3FormsKey =
        typeof __WEB3FORMS_KEY__ === 'string' ? __WEB3FORMS_KEY__.trim() : '';

      // Direct browser delivery via Web3Forms (works on both static CDN hosting like Hostinger and Node.js)
      if (publicWeb3FormsKey) {
        const w3Res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: publicWeb3FormsKey,
            subject: `FairyRule Profil-Anfrage: ${form.name.trim()}`.slice(0, 160),
            from_name: `FairyRule (${form.name.trim()})`,
            email: form.email.trim(),
            replyto: form.email.trim(),
            message: buildPlainSummary(form),
          }),
        });
        const w3Json = await w3Res.json().catch(() => null);
        if (w3Res.ok && w3Json?.success) {
          setSubmitted(true);
          scrollFormTop();
          return;
        }
        setShowMailtoFallback(true);
        setErrorMessage(
          isEn
            ? 'Could not deliver via Web3Forms right now. Please check your Access Key or send via email below.'
            : 'Der Versand über Web3Forms hat gerade nicht geklappt (bitte prüfe kurz den Access Key) — alternativ kannst Du unten direkt per E-Mail absenden.'
        );
        return;
      }

      // Server-backed delivery path (Node.js / AI Studio preview)
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, lang }),
      });
      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? await res.json().catch(() => null)
        : null;

      if (res.ok && data?.ok) {
        if (data.clientDelivery === 'web3forms' && data.web3forms) {
          const w3Res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify(data.web3forms),
          });
          const w3Json = await w3Res.json().catch(() => null);
          if (!w3Res.ok || !w3Json?.success) {
            setShowMailtoFallback(true);
            setErrorMessage(
              isEn
                ? 'Could not deliver via Web3Forms right now. Please check your Access Key or send via email below.'
                : 'Der Versand über Web3Forms hat gerade nicht geklappt (bitte prüfe kurz den Access Key) — alternativ kannst Du unten direkt per E-Mail absenden.'
            );
            return;
          }
        }
        setSubmitted(true);
        scrollFormTop();
      } else {
        const isTransportFallback =
          !data || (typeof data?.code === 'string' && data.code.startsWith('SMTP_'));
        setShowMailtoFallback(isTransportFallback);
        setErrorMessage(
          data?.message ||
            (isEn
              ? 'Your profile could not be sent automatically right now. Please check that WEB3FORMS_ACCESS_KEY is saved in your hosting environment variables, or send via email below.'
              : 'Deine Angaben konnten gerade nicht automatisch versendet werden (bitte prüfe, ob WEB3FORMS_ACCESS_KEY bei Hostinger eingetragen und neu deployed wurde). Alternativ kannst Du unten direkt per E-Mail absenden.')
        );
      }
    } catch {
      setShowMailtoFallback(true);
      setErrorMessage(
        isEn
          ? 'Connection issue while sending. You can send your filled profile directly via email below.'
          : 'Verbindungsfehler beim Senden. Du kannst Dein ausgefülltes Profil unten direkt per E-Mail absenden.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainSummary(form));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setCopiedSummary(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[#FAF9FC] border hairline rounded-sm text-[#1D162B] placeholder:text-[#8B829B] focus:outline-none focus:border-[#5B21B6] transition-colors';
  const textareaClass = `${inputClass} min-h-[104px] resize-y leading-[1.6]`;

  if (submitted) {
    return (
      <div
        ref={formTopRef}
        className="bg-white border hairline-strong rounded-sm p-8 md:p-11 text-left"
      >
        <p className="text-xs font-medium tracking-[0.14em] text-[#9A6F28] mb-3">
          {isEn ? 'Profile received' : 'Profil übermittelt'}
        </p>
        <h3 className="font-serif text-[28px] md:text-[34px] leading-[1.15] text-[#1D162B]">
          {isEn ? 'Thank you for your openness.' : 'Vielen Dank für Deine Offenheit.'}
        </h3>
        <p className="mt-4 text-[15px] leading-[1.7] text-[#584F68] max-w-[56ch]">
          {isEn
            ? 'Your answers have been sent confidentially to cat@fairyrule.com. I will review your profile personally. Cooperation requires compatible expectations, clear boundaries, and trust.'
            : 'Deine Angaben wurden vertraulich an cat@fairyrule.com gesendet. Ich prüfe Deine Angaben persönlich. Eine Zusammenarbeit setzt passende Erwartungen, klare Grenzen und Vertrauen voraus.'}
        </p>
        <p className="mt-5 font-serif italic text-[20px] text-[#1D162B]">Göttin Cat</p>

        <div className="mt-8 pt-6 border-t hairline flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => {
              setForm(INITIAL_STATE);
              setStep(0);
              setSubmitted(false);
              setErrorMessage(null);
            }}
            className="px-4 py-2 text-xs font-medium bg-[#F6F3FB] text-[#5B21B6] border hairline-strong rounded-sm hover:bg-[#5B21B6] hover:text-white transition-colors cursor-pointer"
          >
            {isEn ? 'Fill out a new profile' : 'Neues Profil ausfüllen'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={formTopRef} className="bg-white border hairline-strong rounded-sm overflow-hidden">
      {/* Header & Introduction */}
      <div className="px-6 md:px-8 py-6 border-b hairline bg-[#F6F3FB]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-display text-xs tracking-[0.16em] text-[#5B21B6] font-medium">
            FAIRYRULE
          </p>
          <span className="font-mono text-xs text-[#79708A] tabular-nums">
            {isEn ? `Step ${step + 1} of ${STEPS.length}` : `Abschnitt ${step + 1} von ${STEPS.length}`}
          </span>
        </div>

        <h3 className="mt-2 font-serif text-[26px] md:text-[30px] leading-[1.16] text-[#1D162B]">
          {isEn ? 'Personal Profile & Preferences' : 'Persönliches Profil & Vorlieben'}
        </h3>

        <p className="mt-3 text-sm leading-[1.65] text-[#584F68] max-w-[66ch]">
          {isEn
            ? 'Fairyrule offers personal guidance, coaching, structure, discipline and BDSM. Your answers help me understand your wishes and boundaries. All information is confidential.'
            : 'Fairyrule bietet persönliche Begleitung, Coaching, Struktur, Disziplin und BDSM. Deine Antworten helfen mir, Deine Wünsche und Grenzen zu verstehen. Alle Angaben werden vertraulich behandelt.'}
        </p>

        <p className="mt-2.5 text-xs font-medium text-[#1D162B]">
          {isEn
            ? 'Online service only. No in-person meetings or video services.'
            : 'Das Angebot ist ausschließlich online. Keine persönlichen Treffen oder Videodienste.'}
        </p>
      </div>

      {/* Step navigation strip */}
      <div
        className="px-4 md:px-8 py-3 border-b hairline bg-white overflow-x-auto"
        role="tablist"
        aria-label={isEn ? 'Profile sections' : 'Formularabschnitte'}
      >
        <div className="flex items-center gap-1 min-w-max">
          {STEPS.map((s) => {
            const active = s.id === step;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setErrorMessage(null);
                  setStep(s.id);
                }}
                className={`px-3 py-1.5 text-xs rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#5B21B6] text-white font-medium'
                    : 'text-[#584F68] hover:text-[#1D162B] hover:bg-[#F6F3FB]'
                }`}
              >
                <span className={`font-mono mr-1.5 tabular-nums ${active ? 'text-white/80' : 'text-[#9A6F28]'}`}>
                  {s.num}
                </span>
                {isEn ? s.en : s.de}
              </button>
            );
          })}
        </div>
      </div>

      {/* Form body */}
      <form onSubmit={handleSubmit} noValidate className="p-6 md:p-8 space-y-6">
        {/* Hidden honeypot input against spam bots */}
        <div className="hidden" aria-hidden="true">
          <label>
            Website
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
            />
          </label>
        </div>

        <div className="pb-3 border-b hairline">
          <h4 className="font-serif text-[22px] text-[#1D162B]">
            {isEn ? STEPS[step].fullEn : STEPS[step].fullDe}
          </h4>
        </div>

        {/* STEP 1: Personal Information */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <label htmlFor="fr-name" className="block text-sm font-medium text-[#1D162B] mb-2">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">1.</span>
                {isEn ? 'Name or pseudonym' : 'Name oder Pseudonym'}{' '}
                <span className="text-[#5B21B6]">*</span>
              </label>
              <input
                id="fr-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder={isEn ? 'Your name or preferred pseudonym' : 'Dein Name oder Pseudonym'}
                className={inputClass}
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-[#1D162B] mb-2">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">2.</span>
                {isEn ? 'Email and age' : 'E-Mail und Alter'}{' '}
                <span className="text-[#5B21B6]">*</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="fr-email" className="sr-only">
                    {isEn ? 'Email' : 'E-Mail'}
                  </label>
                  <input
                    id="fr-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder={isEn ? 'Email address' : 'E-Mail-Adresse'}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="fr-age" className="sr-only">
                    {isEn ? 'Age' : 'Alter'}
                  </label>
                  <input
                    id="fr-age"
                    type="number"
                    min={18}
                    max={120}
                    required
                    value={form.age}
                    onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
                    placeholder={isEn ? 'Age (18+)' : 'Alter (18+)'}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="fr-location" className="block text-sm font-medium text-[#1D162B] mb-2">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">3.</span>
                {isEn ? 'City and country' : 'Wohnort und Land'}
              </label>
              <input
                id="fr-location"
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                placeholder={isEn ? 'e.g. Zurich, Switzerland' : 'z. B. Zürich, Schweiz'}
                className={inputClass}
              />
            </div>

            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-2.5">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">4.</span>
                {isEn ? 'Language' : 'Sprache'}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const selected = form.languagePref === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, languagePref: opt.value }))}
                      aria-pressed={selected}
                      className={`px-3.5 py-2.5 text-sm text-left rounded-sm border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#5B21B6] text-white border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      {optLabel(opt, lang)}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>
        )}

        {/* STEP 2: Contact */}
        {step === 1 && (
          <div className="space-y-5">
            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-1">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">5.</span>
                {isEn ? 'Preferred contact methods' : 'Bevorzugte Kontaktwege'}
              </legend>
              <p className="text-xs text-[#79708A] mb-3">
                {isEn ? 'Multiple selection possible' : 'Mehrfachauswahl möglich'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {CONTACT_METHOD_OPTIONS.map((opt) => {
                  const checked = form.contactMethods.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleMulti('contactMethods', opt.value)}
                      aria-pressed={checked}
                      className={`px-3.5 py-2.5 text-sm text-left rounded-sm border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#F3EEF9] text-[#5B21B6] border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      <span>{optLabel(opt, lang)}</span>
                      {checked && <Check size={14} strokeWidth={2.2} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label htmlFor="fr-contact-details" className="block text-sm font-medium text-[#1D162B] mb-2">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">6.</span>
                {isEn
                  ? 'Contact details and preferred times'
                  : 'Kontaktdaten und bevorzugte Kontaktzeiten'}
              </label>
              <input
                id="fr-contact-details"
                type="text"
                value={form.contactDetails}
                onChange={(e) => setForm((p) => ({ ...p, contactDetails: e.target.value }))}
                placeholder={
                  isEn
                    ? 'Handle / phone number & best hours to reach you'
                    : 'Nutzername / Nummer & beste Erreichbarkeit'
                }
                className={inputClass}
              />
            </div>

            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-2.5">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">7.</span>
                {isEn ? 'Discretion' : 'Diskretion'}
              </legend>
              <div className="space-y-2.5">
                {DISCRETION_OPTIONS.map((opt) => {
                  const selected = form.discretion === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, discretion: opt.value }))}
                      aria-pressed={selected}
                      className={`w-full px-4 py-2.5 text-sm text-left rounded-sm border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#5B21B6] text-white border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      {optLabel(opt, lang)}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>
        )}

        {/* STEP 3: Expectations & Goals */}
        {step === 2 && (
          <div className="space-y-5">
            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-1">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">8.</span>
                {isEn ? 'What are you looking for at Fairyrule?' : 'Was suchst Du bei Fairyrule?'}
              </legend>
              <p className="text-xs text-[#79708A] mb-3">
                {isEn ? 'Multiple selection possible' : 'Mehrfachauswahl möglich'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {LOOKING_FOR_OPTIONS.map((opt) => {
                  const checked = form.lookingFor.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleMulti('lookingFor', opt.value)}
                      aria-pressed={checked}
                      className={`px-3.5 py-2.5 text-sm text-left rounded-sm border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#F3EEF9] text-[#5B21B6] border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      <span>{optLabel(opt, lang)}</span>
                      {checked && <Check size={14} strokeWidth={2.2} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label htmlFor="fr-goals" className="block text-sm font-medium text-[#1D162B] mb-2">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">9.</span>
                {isEn ? 'Your goals and expectations' : 'Deine Ziele und Erwartungen'}
              </label>
              <textarea
                id="fr-goals"
                value={form.goals}
                onChange={(e) => setForm((p) => ({ ...p, goals: e.target.value }))}
                placeholder={
                  isEn
                    ? 'What would you like to achieve or experience through our work together?'
                    : 'Was möchtest Du durch die Zusammenarbeit erreichen oder verändern?'
                }
                className={textareaClass}
              />
            </div>

            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-1">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">10.</span>
                {isEn
                  ? 'Which areas may be included?'
                  : 'Welche Lebensbereiche dürfen einbezogen werden?'}
              </legend>
              <p className="text-xs text-[#79708A] mb-3">
                {isEn ? 'Multiple selection possible' : 'Mehrfachauswahl möglich'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {LIFE_AREA_OPTIONS.map((opt) => {
                  const checked = form.lifeAreas.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleMulti('lifeAreas', opt.value)}
                      aria-pressed={checked}
                      className={`px-3 py-2 text-sm text-left rounded-sm border flex items-center justify-between gap-1.5 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#F3EEF9] text-[#5B21B6] border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      <span className="truncate">{optLabel(opt, lang)}</span>
                      {checked && <Check size={13} strokeWidth={2.2} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>
        )}

        {/* STEP 4: BDSM, Preferences & Limits */}
        {step === 3 && (
          <div className="space-y-5">
            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-2.5">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">11.</span>
                {isEn ? 'Your BDSM experience' : 'Deine BDSM Erfahrung'}
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {EXPERIENCE_OPTIONS.map((opt) => {
                  const selected = form.experience === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, experience: opt.value }))}
                      aria-pressed={selected}
                      className={`px-3 py-2.5 text-sm text-left rounded-sm border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#5B21B6] text-white border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      {optLabel(opt, lang)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-1">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">12.</span>
                {isEn ? 'Your interests' : 'Deine Interessen'}
              </legend>
              <p className="text-xs text-[#79708A] mb-3">
                {isEn ? 'Multiple selection possible' : 'Mehrfachauswahl möglich'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {INTEREST_OPTIONS.map((opt) => {
                  const checked = form.interests.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleMulti('interests', opt.value)}
                      aria-pressed={checked}
                      className={`px-3 py-2 text-xs sm:text-sm text-left rounded-sm border flex items-center justify-between gap-1.5 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#F3EEF9] text-[#5B21B6] border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      <span className="truncate">{optLabel(opt, lang)}</span>
                      {checked && <Check size={13} strokeWidth={2.2} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {form.interests.includes('Andere') && (
                <div className="mt-3">
                  <label htmlFor="fr-interests-other" className="sr-only">
                    {isEn ? 'Other interests' : 'Weitere Interessen'}
                  </label>
                  <input
                    id="fr-interests-other"
                    type="text"
                    value={form.interestsOther}
                    onChange={(e) => setForm((p) => ({ ...p, interestsOther: e.target.value }))}
                    placeholder={
                      isEn ? 'Specify other interests…' : 'Weitere Interessen kurz beschreiben…'
                    }
                    className={inputClass}
                  />
                </div>
              )}
            </fieldset>

            <div>
              <label htmlFor="fr-explore" className="block text-sm font-medium text-[#1D162B] mb-2">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">13.</span>
                {isEn ? 'What would you like to explore?' : 'Was möchtest Du erkunden?'}
              </label>
              <textarea
                id="fr-explore"
                value={form.explore}
                onChange={(e) => setForm((p) => ({ ...p, explore: e.target.value }))}
                placeholder={
                  isEn
                    ? 'Fantasies, dynamics, or areas you are curious to deepen…'
                    : 'Themen, Dynamiken oder Bereiche, die Dich besonders reizen…'
                }
                className={textareaClass}
              />
            </div>

            <div>
              <label htmlFor="fr-limits" className="block text-sm font-medium text-[#1D162B] mb-2">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">14.</span>
                {isEn ? 'Your hard limits' : 'Deine absoluten Tabus und Grenzen'}
              </label>
              <textarea
                id="fr-limits"
                value={form.hardLimits}
                onChange={(e) => setForm((p) => ({ ...p, hardLimits: e.target.value }))}
                placeholder={
                  isEn
                    ? 'Clear boundaries and topics that are strictly off-limits…'
                    : 'Klare Grenzen und Themen, die für Dich absolut ausgeschlossen sind…'
                }
                className={textareaClass}
              />
            </div>
          </div>
        )}

        {/* STEP 5: Cooperation & Budget */}
        {step === 4 && (
          <div className="space-y-5">
            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-2.5">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">15.</span>
                {isEn ? 'Monthly budget' : 'Monatliches Budget'}
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {BUDGET_OPTIONS.map((opt) => {
                  const selected = form.budget === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, budget: opt.value }))}
                      aria-pressed={selected}
                      className={`px-3.5 py-2.5 text-sm font-mono tabular-nums text-left rounded-sm border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#5B21B6] text-white border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      {optLabel(opt, lang)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-2.5">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">16.</span>
                {isEn ? 'Preferred duration' : 'Gewünschte Dauer'}
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {DURATION_OPTIONS.map((opt) => {
                  const selected = form.duration === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, duration: opt.value }))}
                      aria-pressed={selected}
                      className={`px-3.5 py-2.5 text-sm text-left rounded-sm border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#5B21B6] text-white border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      {optLabel(opt, lang)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-2.5">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">17.</span>
                {isEn ? 'Daily time available' : 'Täglicher Zeitaufwand'}
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {DAILY_TIME_OPTIONS.map((opt) => {
                  const selected = form.dailyTime === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, dailyTime: opt.value }))}
                      aria-pressed={selected}
                      className={`px-3.5 py-2.5 text-sm text-left rounded-sm border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#5B21B6] text-white border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      {optLabel(opt, lang)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-2.5">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">18.</span>
                {isEn ? 'Preferred feedback' : 'Gewünschte Rückmeldungen'}
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FEEDBACK_OPTIONS.map((opt) => {
                  const selected = form.feedbackFrequency === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, feedbackFrequency: opt.value }))}
                      aria-pressed={selected}
                      className={`px-3.5 py-2.5 text-sm text-left rounded-sm border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#5B21B6] text-white border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      {optLabel(opt, lang)}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>
        )}

        {/* STEP 6: Final Questions & Confirmation */}
        {step === 5 && (
          <div className="space-y-6">
            <div>
              <label htmlFor="fr-anything-else" className="block text-sm font-medium text-[#1D162B] mb-2">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">19.</span>
                {isEn ? 'Anything else I should know?' : 'Was sollte ich sonst wissen?'}
              </label>
              <textarea
                id="fr-anything-else"
                value={form.anythingElse}
                onChange={(e) => setForm((p) => ({ ...p, anythingElse: e.target.value }))}
                placeholder={
                  isEn
                    ? 'Anything personal, practical, or important you wish to add…'
                    : 'Alles Weitere, was für das Kennenlernen wichtig sein könnte…'
                }
                className={textareaClass}
              />
            </div>

            <fieldset>
              <legend className="block text-sm font-medium text-[#1D162B] mb-2.5">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">20.</span>
                {isEn ? 'How did you find Fairyrule?' : 'Wie hast Du Fairyrule gefunden?'}
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {FOUND_VIA_OPTIONS.map((opt) => {
                  const selected = form.foundVia === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, foundVia: opt.value }))}
                      aria-pressed={selected}
                      className={`px-3.5 py-2.5 text-sm text-left rounded-sm border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#5B21B6] text-white border-[#5B21B6] font-medium'
                          : 'bg-[#FAF9FC] text-[#1D162B] hairline hover:border-[#5B21B6]/50'
                      }`}
                    >
                      {optLabel(opt, lang)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="pt-4 border-t hairline">
              <legend className="block text-sm font-medium text-[#1D162B] mb-3">
                <span className="font-mono text-xs text-[#9A6F28] mr-1.5">21.</span>
                {isEn ? 'Confirmation' : 'Bestätigung'}{' '}
                <span className="text-[#5B21B6]">*</span>
              </legend>
              <div className="space-y-3">
                {[
                  {
                    key: 'confirmAge18' as const,
                    de: 'Ich bin mindestens 18 Jahre alt.',
                    en: 'I am at least 18.',
                  },
                  {
                    key: 'confirmHonest' as const,
                    de: 'Meine Angaben sind ehrlich.',
                    en: 'My answers are honest.',
                  },
                  {
                    key: 'confirmOnlineOnly' as const,
                    de: 'Ich akzeptiere das reine Onlineangebot ohne Treffen oder Videos.',
                    en: 'I accept the online-only service without meetings or video.',
                  },
                  {
                    key: 'confirmConfidential' as const,
                    de: 'Ich bin mit der vertraulichen Verarbeitung meiner Angaben einverstanden.',
                    en: 'I consent to confidential processing of my information.',
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start gap-3 text-sm text-[#3F374E] cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={form[item.key]}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, [item.key]: e.target.checked }))
                      }
                      className="mt-1 w-4 h-4 accent-[#5B21B6] shrink-0"
                    />
                    <span>{isEn ? item.en : item.de}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="p-5 bg-[#FAF9FC] border hairline rounded-sm text-sm leading-[1.65] text-[#584F68]">
              <p>
                {isEn
                  ? 'Thank you for your openness. I will review your answers personally. Cooperation requires compatible expectations, clear boundaries and trust.'
                  : 'Vielen Dank für Deine Offenheit. Ich prüfe Deine Angaben persönlich. Eine Zusammenarbeit setzt passende Erwartungen, klare Grenzen und Vertrauen voraus.'}
              </p>
              <p className="mt-2 font-serif italic text-[18px] text-[#1D162B]">Göttin Cat</p>
            </div>
          </div>
        )}

        {/* Inline error & optional email-client fallback */}
        {errorMessage && (
          <div
            role="alert"
            className="p-4 bg-[#FDF6F6] border border-[#DC2626]/25 rounded-sm text-sm text-[#7F1D1D] space-y-3"
          >
            <p>{errorMessage}</p>
            {showMailtoFallback && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors whitespace-nowrap"
                >
                  <Mail size={14} strokeWidth={1.7} />
                  <span>
                    {isEn
                      ? 'Send via email app (cat@fairyrule.com)'
                      : 'Per E-Mail-Programm an cat@fairyrule.com senden'}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white text-[#1D162B] border hairline-strong rounded-sm hover:border-[#5B21B6] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedSummary ? (
                    <Check size={14} className="text-[#5B21B6]" />
                  ) : (
                    <Copy size={14} />
                  )}
                  <span>
                    {copiedSummary
                      ? isEn
                        ? 'Copied'
                        : 'Kopiert'
                      : isEn
                        ? 'Copy answers'
                        : 'Antworten kopieren'}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Bottom navigation bar */}
        <div className="pt-5 border-t hairline flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={goPrev}
            disabled={step === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[#584F68] border hairline rounded-sm hover:text-[#1D162B] hover:border-[#5B21B6]/40 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft size={14} strokeWidth={1.7} />
            <span>{isEn ? 'Back' : 'Zurück'}</span>
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{isEn ? 'Continue' : 'Weiter'}</span>
              <ArrowRight size={14} strokeWidth={1.7} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Send size={14} strokeWidth={1.7} />
              <span>
                {submitting
                  ? isEn
                    ? 'Sending…'
                    : 'Wird gesendet…'
                  : isEn
                    ? 'Submit profile confidentially'
                    : 'Profil vertraulich absenden'}
              </span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
