import fairyLogoImg from '../assets/images/hp/home_1.png';
import heroMaskImg from '../assets/images/hp/hero_bg.jpg';
import handcuffsSilkImg from '../assets/images/hp/home_2.jpeg';
import whipSilkImg from '../assets/images/hp/home_3.jpeg';
import padlockKeyImg from '../assets/images/hp/angebot_3.jpeg';
import journalQuillImg from '../assets/images/hp/angebot_5.jpeg';
import collarSilkImg from '../assets/images/hp/angebot_7.jpeg';
import aboutPortraitImg from '../assets/images/hp/about_1.jpeg';
import blogShrineImg from '../assets/images/hp/blog_1.jpg';
import derErsteBefehlMp3 from '../assets/audio/der_erste_befehl.mp3';
import type { Language } from '../i18n/LanguageContext';

export const SITE_ASSETS = {
  fairyLogo: fairyLogoImg,
  heroMask: heroMaskImg,
  handcuffsSilk: handcuffsSilkImg,
  whipSilk: whipSilkImg,
  padlockKey: padlockKeyImg,
  journalQuill: journalQuillImg,
  collarSilk: collarSilkImg,
  aboutPortrait: aboutPortraitImg,
  blogShrine: blogShrineImg,
  derErsteBefehlAudio: derErsteBefehlMp3,
};

export const CONTACT_INFO = {
  email: 'cat@fairyrule.com',
  phoneDisplay: '+41 76 707 50 05',
  phoneHref: '+41767075005',
  telegram: '@fairyrule',
  telegramUrl: 'https://t.me/fairyrule',
  teleguard: 'FBAGFQJRP',
  threema: 'VP595KK4',
  threemaUrl: 'https://threema.id/VP595KK4',
  signal: 'fairyrule.25',
  appUrl: 'https://fairyrealmapp.ai.studio',
  intakeFormDirectUrl: 'https://www.fairyrule.com/contact',
  testEmail: 'test@mail.com',
  testPass: 'test123',
};

export interface ServicePillar {
  index: string;
  cadenceLabel: string;
  title: string;
  priceMain: string;
  priceSub: string;
  priceLabel: string;
  summary: string;
  details: string[];
  image: string;
  imageAlt: string;
  featured?: boolean;
}

export interface ServiceComparisonRow {
  label: string;
  values: [string, string, string];
}

export interface RealmRule {
  id: string;
  code: string;
  title: string;
  note: string;
}

export interface RealmTask {
  id: string;
  title: string;
  cadence: string;
  due: string;
  defaultDone: boolean;
}

export interface CheckinEntry {
  id: string;
  date: string;
  focus: string;
  note: string;
  reply: string;
}

export type InsightCategory = 'alle' | 'audio' | 'blog';

export interface InsightItem {
  id: string;
  category: 'audio' | 'blog';
  title: string;
  subtitle?: string;
  meta: string;
  excerpt: string;
  audioSrc?: string;
  paragraphs: string[];
}

export interface ProcessStep {
  index: string;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface LocalizedContent {
  nav: {
    links: { href: string; label: string }[];
    cta: string;
    ctaMobile: string;
    switchLabel: string;
    switchAria: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    kicker: string;
    headline: string;
    lead: string;
    quote: string;
    primaryCta: string;
    secondaryCta: string;
    maskAlt: string;
    philosophyKicker: string;
    philosophyHeading: string;
    philosophyMeta: string;
    philosophyPillars: { index: string; title: string; text: string }[];
    goalsKicker: string;
    goalsHeading: string;
    goalsIntro: string;
    goalAreas: { title: string; detail: string }[];
  };
  services: {
    kicker: string;
    heading: string;
    intro: string;
    appIncluded: string;
    noObligation: string;
    featuredCta: string;
    cardCta: string;
    comparisonHeading: string;
    comparisonSubline: string;
    comparisonRows: ServiceComparisonRow[];
    coachingFocus: {
      kicker: string;
      heading: string;
      paragraphs: string[];
      cta: string;
    };
    pillars: ServicePillar[];
  };
  fairyRealm: {
    kicker: string;
    heading: string;
    intro: string;
    openApp: string;
    stillAlt: string;
    testAccessHeading: string;
    userLabel: string;
    passLabel: string;
    copyHint: string;
    previewSummary: (done: number, total: number) => string;
    tabs: { id: 'regeln' | 'aufgaben' | 'checkin'; label: string }[];
    focusLabel: string;
    focusOptions: string[];
    checkinPlaceholder: string;
    checkinSubmit: string;
    checkinJustNow: string;
    checkinSavedReply: string;
    feedbackPrefix: string;
    rules: RealmRule[];
    tasks: RealmTask[];
    entries: CheckinEntry[];
  };
  about: {
    kicker: string;
    heading: string;
    portraitAlt: string;
    paragraphs: string[];
    locationLabel: string;
    locationValue: string;
    languagesLabel: string;
    languagesValue: string;
    experienceLabel: string;
    experienceValue: string;
  };
  insights: {
    kicker: string;
    heading: string;
    intro: string;
    filterAria: string;
    filters: { id: InsightCategory; label: string }[];
    audioBadge: string;
    audioTitle: string;
    audioSubline: string;
    audioPlayAria: string;
    audioPauseAria: string;
    audioMuteAria: string;
    audioUnmuteAria: string;
    audioSeekLabel: string;
    audioPlayError: string;
    audioLoadError: string;
    listenLabel: string;
    pauseLabel: string;
    readLabel: string;
    blogImageAlt: string;
    modalCloseAria: string;
    modalFooterText: string;
    modalCta: string;
    items: InsightItem[];
  };
  process: {
    kicker: string;
    heading: string;
    intro: string;
    steps: ProcessStep[];
    faqKicker: string;
    faqHeading: string;
    faqs: FaqItem[];
  };
  contact: {
    kicker: string;
    heading: string;
    intro: string;
    copyEmailAria: string;
    copyPhoneAria: string;
    messengersHeading: string;
    copyAriaPrefix: string;
    copiedLabel: string;
    locationNote: string;
    formHeading: string;
    formSubline: string;
    openNewTab: string;
    loadingForm: string;
    iframeTitle: string;
  };
  footer: {
    locationLine: string;
    contactLink: string;
    imprint: string;
    privacy: string;
    terms: string;
    closeAria: string;
    imprintBody: string[];
    privacyBody: string[];
    termsBody: string[];
  };
}

const DE_CONTENT: LocalizedContent = {
  nav: {
    links: [
      { href: '#angebot', label: 'Angebot' },
      { href: '#fairyrealm', label: 'FairyRealm' },
      { href: '#ueber-mich', label: 'Über mich' },
      { href: '#einblicke', label: 'Einblicke' },
      { href: '#audio-bereich', label: 'Audio-Login' },
    ],
    cta: 'Erstgespräch',
    ctaMobile: 'Erstgespräch anfragen',
    switchLabel: 'EN',
    switchAria: 'Switch language to English',
    openMenu: 'Menü öffnen',
    closeMenu: 'Menü schließen',
  },
  hero: {
    kicker: 'Virtuelle Dominanz · Strenge Kontrolle & humorvolle Fürsorge',
    headline: 'Willkommen in Deiner neuen Ordnung.',
    lead: 'Du suchst Halt in Deiner Hingabe und Struktur in Deinem Verlangen? Ich bin die Frau, die Deine Bedürfnisse erkennt – und lenkt. Dominant, erfahren und achtsam gebe ich Dir eine klare, konsequente Hand und eine Stimme, die Dich leitet, fordert und fördert.',
    quote:
      '„Strenge und Fürsorge sind bei mir keine Gegensätze, sondern zwei Seiten derselben Medaille.“',
    primaryCta: 'Erstgespräch anfragen',
    secondaryCta: 'FairyRealm App entdecken',
    maskAlt: 'Filigrane schwarze Maske auf heller, schimmernder Seide',
    philosophyKicker: 'Meine Philosophie der Dominanz',
    philosophyHeading: 'Struktur. Präsenz. Disziplin. Verbindung.',
    philosophyMeta: '15+ Jahre Erfahrung · Schweizerdeutsch, Deutsch & Englisch',
    philosophyPillars: [
      {
        index: '01',
        title: 'Struktur & Präsenz',
        text: 'Individuelle Kontrolle, disziplinierende Routinen und klare Regeln, die Deinem Alltag echten Halt geben.',
      },
      {
        index: '02',
        title: 'Strenge & Fürsorge',
        text: 'Konsequente Führung mit achtsamem Blick und trockenem Humor – fordernd, fördernd und stets aufmerksam.',
      },
      {
        index: '03',
        title: 'Tiefe statt Klischee',
        text: 'Kein Vokabular unter der Gürtellinie und keine oberflächlichen Demütigungen, sondern respektvolle Erkundung.',
      },
      {
        index: '04',
        title: 'Verbindung & Richtung',
        text: 'Ein geschützter Raum für bewusste Hingabe: Du darfst Dich fallen lassen – in die Richtung, die ich bestimme.',
      },
    ],
    goalsKicker: 'Ziele erreichen mit BDSM',
    goalsHeading: 'Dominanz als wirksames Werkzeug für echte Veränderung',
    goalsIntro:
      'Wo gute Vorsätze im Alltag oft verpuffen, schafft eine konsequente BDSM-Dynamik echte Verbindlichkeit. Mit klaren Regeln, Rechenschaft und gezielter Führung nutzen wir Deine Hingabe als starken Antrieb für persönliche Ziele – strukturiert begleitet durch die FairyRealm App.',
    goalAreas: [
      {
        title: 'Gesünder leben',
        detail: 'Bewegung, Ernährung, Schlaf und verlässliche Alltagsroutinen nachhaltig verankern.',
      },
      {
        title: 'Abstinenz & Pornosucht überwinden',
        detail:
          'Klare Grenzen, feste Check-ins und bewusste Umlenkung Deiner Energie statt Rückfällen.',
      },
      {
        title: 'Haushaltsordnung',
        detail: 'Klare Abläufe, Disziplin im Alltag und konsequente Pflege Deines Umfelds.',
      },
      {
        title: 'Karriere & Fokus',
        detail:
          'Aufschieben beenden, Prioritäten durchziehen und berufliche Ziele konsequent erreichen.',
      },
      {
        title: 'Impuls- & Orgasmuskontrolle',
        detail: 'Verlangen strukturiert lenken und Selbstbeherrschung gezielt als Antrieb nutzen.',
      },
      {
        title: 'Eigene Lebensziele',
        detail:
          'Persönliche Vorhaben werden gemeinsam in klare Regeln, Aufgaben und Meilensteine übersetzt.',
      },
    ],
  },
  services: {
    kicker: 'Angebot & Preise',
    heading: 'Drei klare Formate — auf einen Blick',
    intro:
      'Wähle die Intensität, die zu Deinem Alltag und Deinen Zielen passt: enge 1:1-Begleitung, planbares Wochenprogramm oder zielgerichtetes Coaching.',
    appIncluded: 'Inklusive FairyRealm App',
    noObligation: 'Erstgespräch unverbindlich',
    featuredCta: 'Erstgespräch anfragen',
    cardCta: 'Format anfragen',
    comparisonHeading: 'Die drei Formate im direkten Vergleich',
    comparisonSubline: 'Alle Formate beinhalten den Zugang zur FairyRealm App.',
    comparisonRows: [
      {
        label: 'Austausch',
        values: [
          'Täglich & persönlich',
          'Wochenfeedback (kein tägl. Chat)',
          'Nach Vereinbarung & Thema',
        ],
      },
      {
        label: 'Struktur',
        values: [
          'Individuelles Regelwerk & Routinen',
          '3 Aufgaben / Woche + Mitbestimmung',
          'Zielplan, Regeln & Reflexion',
        ],
      },
      {
        label: 'Ideal für',
        values: [
          'Enge, kontinuierliche 1:1-Führung',
          'Klare, planbare Wochenimpulse',
          'Gesundheit, Abstinenz, selbstbestimmte Sexualität, Ordnung & Karriere',
        ],
      },
      {
        label: 'Tribute',
        values: [
          'Individuell im Erstgespräch',
          '30 CHF / Woche',
          'Individuell nach Thema & Umfang',
        ],
      },
    ],
    pillars: [
      {
        index: '01',
        cadenceLabel: 'Täglicher Kontakt · 1:1',
        title: 'Personalisierte Begleitung',
        priceMain: 'Individuell',
        priceSub: 'Tribute im Erstgespräch',
        priceLabel: 'Individuell · Tribute im Erstgespräch',
        summary:
          'Enge, persönlich geführte 1:1-Begleitung mit maßgeschneidertem Regelwerk und täglicher Präsenz im Alltag.',
        details: [
          'Individuelles, verbindliches Regelwerk',
          'Täglicher Austausch & persönliche Rückmeldung',
          'Maßgeschneiderte Aufgaben & feste Routinen',
          'Direkt strukturiert über die FairyRealm App',
        ],
        image: SITE_ASSETS.handcuffsSilk,
        imageAlt: 'Schwarz-Weiß-Aufnahme von Handschellen auf schimmernder Seide',
        featured: true,
      },
      {
        index: '02',
        cadenceLabel: 'Planbar · Pro Kalenderwoche',
        title: 'Wochenprogramm',
        priceMain: '30 CHF',
        priceSub: 'pro Woche',
        priceLabel: '30 CHF / Woche',
        summary:
          'Klare, kalkulierbare Struktur für jede Kalenderwoche — verlässliche Führung ohne täglichen Chat.',
        details: [
          '3 gezielte Aufgaben pro Kalenderwoche',
          'Regeln, die Du zum Teil selbst mitbestimmst',
          'Persönliches Feedback am Wochenabschluss',
          'Kein täglicher Austausch — fokussiert & planbar',
        ],
        image: SITE_ASSETS.padlockKey,
        imageAlt: 'Verziertes Schloss mit Schlüssel auf heller Seide',
      },
      {
        index: '03',
        cadenceLabel: 'Zielorientiert · BDSM-Fokus',
        title: 'Coaching',
        priceMain: 'Individuell',
        priceSub: 'Nach Thema & Umfang',
        priceLabel: 'Individuell · Nach Thema & Umfang',
        summary:
          'Gezieltes Coaching für konkrete Lebensziele — mit Lustkontrolle und BDSM als wirksamem Antrieb.',
        details: [
          'Befriedigende Sexualität mit sich selbst lernen & Paarbeziehung entlasten',
          'Gesünder leben, Abstinenz & Pornosucht überwinden',
          'Haushaltsordnung, Karriere, Fokus & Gewohnheiten',
          'Lustkontrolle & BDSM als verbindliches Werkzeug',
        ],
        image: SITE_ASSETS.journalQuill,
        imageAlt: 'Gebundenes Notizbuch und Schreibfeder auf dunkler Seide',
      },
    ],
    coachingFocus: {
      kicker: '03. Coaching · Schwerpunkt Sexualität & Partnerschaft',
      heading: 'Befriedigende Sexualität mit sich selbst lässt sich lernen',
      paragraphs: [
        'Eine wirklich erfüllende Sexualität mit sich selbst entsteht nicht einfach nebenbei — sie ist etwas, das man bewusst lernen, gestalten und kultivieren darf.',
        'Gerade wenn Du in einer Partnerschaft lebst, in der Dein Gegenüber nicht dieselben Vorlieben teilt oder wenig bis gar kein Interesse an gemeinsamer Sexualität hat, Du aber bewusst in der Beziehung bleiben möchtest und Außenbeziehungen nicht infrage kommen, staut sich oft stiller Druck an. Eine klare sexuelle Struktur und der gezielte Aufbau einer guten, befriedigenden sexuellen Beziehung zu Dir selbst helfen genau dabei, diesen Druck aus der Paarbeziehung zu nehmen.',
      ],
      cta: 'Coaching vertraulich anfragen',
    },
  },
  fairyRealm: {
    kicker: 'Die Begleit-App',
    heading: 'FairyRealm — dein ruhiger Alltag im Blick',
    intro:
      'Klar, übersichtlich und farblich auf deine FairyRealm App abgestimmt: Regeln, Aufgaben und tägliche Check-ins bleiben strukturiert an einem Ort.',
    openApp: 'FairyRealm App öffnen',
    stillAlt: 'Geflochtenes Leder auf heller Seide in Schwarz-Weiß',
    testAccessHeading: 'Testzugang zur Web-App',
    userLabel: 'Benutzer',
    passLabel: 'Passwort',
    copyHint: 'Klicken, um die Zugangsdaten für den Testlogin zu kopieren.',
    previewSummary: (done, total) => `Vorschau · ${done} von ${total} Aufgaben erledigt`,
    tabs: [
      { id: 'regeln', label: 'Regeln' },
      { id: 'aufgaben', label: 'Aufgaben' },
      { id: 'checkin', label: 'Check-in' },
    ],
    focusLabel: 'Tages- & Wochenfokus',
    focusOptions: ['Ruhig & fokussiert', 'Ausgeglichen', 'Leicht unruhig'],
    checkinPlaceholder: 'Kurze Check-in-Notiz testen…',
    checkinSubmit: 'Notiz in Vorschau eintragen',
    checkinJustNow: 'Gerade eben',
    checkinSavedReply: 'Im Vorschau-Modus gespeichert.',
    feedbackPrefix: 'Rückmeldung',
    rules: [
      {
        id: 'r1',
        code: 'I',
        title: 'Morgenmeldung bis 08:30 Uhr',
        note: 'Kurze, ruhige Notiz zum Start in den Tag und zum Fokus.',
      },
      {
        id: 'r2',
        code: 'II',
        title: 'Aufmerksamkeit vor Tempo',
        note: 'Aufgaben werden bewusst abgeschlossen, nicht nebenbei abgehakt.',
      },
      {
        id: 'r3',
        code: 'III',
        title: 'Ehrliche Reflexion am Abend',
        note: 'Was lief klar, was braucht morgen mehr Ruhe oder Konsequenz?',
      },
      {
        id: 'r4',
        code: 'IV',
        title: 'Respektvolle Kommunikation',
        note: 'Klare Worte, verlässliche Rückmeldung und keine stillen Alleingänge.',
      },
    ],
    tasks: [
      {
        id: 't1',
        title: 'Morgendliches Check-in eintragen',
        cadence: 'Täglich',
        due: '08:30 Uhr',
        defaultDone: true,
      },
      {
        id: 't2',
        title: 'Audio „Der erste Befehl“ in Ruhe anhören',
        cadence: '3× pro Woche',
        due: 'Heute, 19:00 Uhr',
        defaultDone: false,
      },
      {
        id: 't3',
        title: 'Abendnotiz im Tagebuch festhalten',
        cadence: 'Täglich',
        due: '21:30 Uhr',
        defaultDone: false,
      },
      {
        id: 't4',
        title: 'Wochenrückblick für das Gespräch vorbereiten',
        cadence: 'Wöchentlich',
        due: 'Sonntag',
        defaultDone: false,
      },
    ],
    entries: [
      {
        id: 'c1',
        date: 'Heute · 08:14',
        focus: 'Ruhig & fokussiert',
        note: 'Gut geschlafen, Morgenroutine pünktlich eingehalten.',
        reply: 'Gelesen. Behalte genau diese Ruhe für den Nachmittag bei.',
      },
      {
        id: 'c2',
        date: 'Gestern · 21:22',
        focus: 'Ausgeglichen',
        note: 'Audio-Sequenz abgeschlossen, Gedanken geordnet.',
        reply: 'Gut umgesetzt. Morgen früh wieder wie vereinbart.',
      },
      {
        id: 'c3',
        date: 'Vor 2 Tagen · 08:28',
        focus: 'Leicht unruhig',
        note: 'Viel Arbeit heute, ich halte mich an die klare Reihenfolge.',
        reply: 'Eins nach dem anderen. Kurze Rückmeldung nach dem Mittagstermin.',
      },
    ],
  },
  about: {
    kicker: 'Über mich',
    heading: 'Cat the Fairy — konsequent, ruhig und mit Humor',
    portraitAlt: 'Cat the Fairy — Schwarz-Weiß-Porträt von FairyRule',
    paragraphs: [
      'Ich lebe in der Schweiz, stehe fest im Leben und begleite seit über 15 Jahren als Online-Domina vor allem devote Männer — ob Single oder in fester Ehe und Partnerschaft —, die sich in ihrer Submission mehr Klarheit, Struktur und bewusste Führung wünschen.',
      'Für mich bedeutet Führung nicht Lautstärke oder künstliche Strenge, sondern Verlässlichkeit, Aufmerksamkeit und ein feines Gespür dafür, wann Konsequenz gut tut — und wann ein ehrliches Lächeln genau das Richtige ist.',
      'Ob über tägliche Check-ins, geführte Audios oder die FairyRealm App: Das Ziel ist immer ein ruhiger, absolut diskreter Rahmen, der zu deinem echten Leben passt.',
    ],
    locationLabel: 'Standort',
    locationValue: 'Schweiz · Virtuell & weltweit',
    languagesLabel: 'Sprachen',
    languagesValue: 'Schweizerdeutsch · Hochdeutsch · Englisch',
    experienceLabel: 'Erfahrung',
    experienceValue: 'Über 15 Jahre Praxis',
  },
  insights: {
    kicker: 'Audio & Blog',
    heading: 'Stimme, Gedanken und Einblicke',
    intro:
      'Höre direkt in die Originalaufnahme „Der erste Befehl“ hinein oder lies ruhige Artikel über Hypnose, Konditionierung und bewusste Hingabe.',
    filterAria: 'Einblicke filtern',
    filters: [
      { id: 'alle', label: 'Alle' },
      { id: 'audio', label: 'Audio' },
      { id: 'blog', label: 'Blog' },
    ],
    audioBadge: 'Original-Audio',
    audioTitle: 'Der erste Befehl',
    audioSubline: 'Lass Dich fallen · Cat the Fairy',
    audioPlayAria: 'Der erste Befehl abspielen',
    audioPauseAria: 'Audio pausieren',
    audioMuteAria: 'Stummschalten',
    audioUnmuteAria: 'Ton einschalten',
    audioSeekLabel: 'Wiedergabeposition',
    audioPlayError: 'Die Wiedergabe konnte nicht gestartet werden. Bitte erneut klicken.',
    audioLoadError: 'Die Audio-Datei konnte gerade nicht geladen werden.',
    listenLabel: 'Anhören',
    pauseLabel: 'Pausieren',
    readLabel: 'Lesen',
    blogImageAlt: 'Schwarz-Weiß-Editorial-Aufnahme aus dem FairyRule Blog',
    modalCloseAria: 'Artikel schließen',
    modalFooterText: 'Möchtest du das Thema persönlich besprechen?',
    modalCta: 'Erstgespräch anfragen',
    items: [
      {
        id: 'audio-erster-befehl',
        category: 'audio',
        title: 'Der erste Befehl',
        subtitle: 'Lass Dich fallen',
        meta: 'Audio · Originalaufnahme · Cat the Fairy',
        excerpt:
          'Schließe die Augen, atme ruhig durch und lass Dich von meiner Stimme leiten — eine direkte Hörprobe meiner klaren, ruhigen Führung.',
        audioSrc: SITE_ASSETS.derErsteBefehlAudio,
        paragraphs: [
          '„Der erste Befehl – Lass Dich fallen“ ist die Original-Audioaufnahme von Cat the Fairy.',
          'In der persönlichen Begleitung und im Coaching entstehen auf Wunsch individuelle Audio-Impulse, die gezielt auf Deine Themen, Deine Ruhe und Deine Hingabe abgestimmt sind.',
        ],
      },
      {
        id: 'blog-hypnose',
        category: 'blog',
        title: 'Was erotische Hypnose wirklich ist — und was nicht',
        meta: 'Blog · 5 Min. Lesezeit · Psychologie',
        excerpt:
          'Abseits von Klischees geht es bei erotischer Hypnose um Vertrauen, Aufmerksamkeit und die bewusste Kunst des Loslassens.',
        paragraphs: [
          'Viele Vorstellungen über Hypnose stammen aus der Unterhaltung: Kontrollverlust, fremder Wille, mysteriöse Tricks. In der Realität ist das Gegenteil der Fall. Ohne Vertrauen, Aufmerksamkeit und deine aktive Zustimmung geschieht nichts.',
          'In einer strukturierten Dynamik wirkt geführte Sprache wie ein ruhiger Rahmen. Sie hilft dabei, das ständige Nachdenken im Alltag für einen Moment leiser zu stellen und Präsenz zu erleben.',
          'Gerade deshalb beginnt jede Audio-Arbeit bei FairyRule mit klaren Absprachen, Respekt und einem Tempo, das zu dir passt.',
        ],
      },
      {
        id: 'blog-konditionierung',
        category: 'blog',
        title: 'Konditionierte Aufmerksamkeit durch klare Rituale',
        meta: 'Blog · 6 Min. Lesezeit · Struktur',
        excerpt:
          'Warum kleine, verlässliche Wiederholungen im Alltag oft tiefer wirken als große, einmalige Gesten.',
        paragraphs: [
          'Veränderung entsteht selten durch Lautstärke. Sie wächst in ruhigen Wiederholungen: eine feste Zeit am Morgen, eine bewusste Notiz am Abend, ein klares Signal, dass ein Abschnitt beginnt oder endet.',
          'Mit der FairyRealm App werden diese Rituale greifbar, ohne den Alltag zu überladen. Statt komplizierter Systeme gibt es wenige, aber eindeutige Ankerpunkte.',
          'Disziplin bedeutet dabei nicht Härte um ihrer selbst willen — sondern Klarheit, die Raum für echte Entspannung lässt.',
        ],
      },
      {
        id: 'blog-hingabe',
        category: 'blog',
        title: 'Hingabe als bewusste Entscheidung',
        meta: 'Blog · 4 Min. Lesezeit · Dynamik',
        excerpt:
          'Wer Verantwortung im Beruf trägt, sucht privat oft keinen weiteren Lärm, sondern eine ruhige, klare Führung.',
        paragraphs: [
          'Viele Menschen, die sich für eine virtuelle Begleitung entscheiden, stehen mitten im Leben und treffen täglich Dutzende Entscheidungen.',
          'Die Freiheit einer gut geführten Struktur liegt darin, einen Teil dieser inneren Unruhe abgeben zu dürfen – in einem Rahmen, der vorher gemeinsam definiert wurde.',
          'Verlässlichkeit, Diskretion und ein trockener, ehrlicher Humor sind dabei das Fundament jeder längerfristigen Zusammenarbeit.',
        ],
      },
      {
        id: 'blog-sexlose-ehe',
        category: 'blog',
        title: 'Sexlose Ehe & devote Neigung: Wie klare Struktur den Druck aus der Partnerschaft nimmt',
        meta: 'Blog · 5 Min. Lesezeit · Partnerschaft & Coaching',
        excerpt:
          'Wenn in einer festen Beziehung Nähe fehlt oder Vorlieben nicht geteilt werden, Außenbeziehungen aber nicht infrage kommen, hilft eine gute, geleitete Sexualität mit sich selbst.',
        paragraphs: [
          'Viele Menschen in langjährigen Ehen oder Partnerschaften kennen eine stille Einsamkeit: Man liebt den Menschen an seiner Seite, teilt Alltag, Familie und Verantwortung — doch die Sexualität ist eingeschlafen, oder die eigene devote Neigung findet im Miteinander keinen Platz.',
          'Gleichzeitig kommt eine Trennung oder eine Außenbeziehung für viele aus Überzeugung nicht infrage. Wer diesen inneren Konflikt über Jahre verdrängt, spürt oft wachsende Frustration, Heimlichkeit oder stillen Druck gegenüber dem Partner.',
          'Befriedigende Sexualität mit sich selbst ist nichts, das automatisch entsteht — sie lässt sich bewusst lernen. Durch klare sexuelle Struktur, achtsame Impulse, bewusste Rituale und diskrete Online-Führung baust Du eine erfüllende, würdevolle Beziehung zu Deiner eigenen Lust auf.',
          'Das Ergebnis entlastet häufig beide Seiten: Der Erwartungsdruck in der Paarbeziehung sinkt spürbar, während Du Deine devote Veranlagung respektvoll, diskret und ganz ohne Fremdgehen leben darfst.',
        ],
      },
      {
        id: 'blog-domina-gesucht',
        category: 'blog',
        title: 'Online Domina gesucht? Diskrete Submission für devote Männer — Single oder verheiratet',
        meta: 'Blog · 5 Min. Lesezeit · Submission & Führung',
        excerpt:
          'Warum beruflich erfolgreiche, devote Männer in einsamen oder sexlosen Lebensphasen gezielt nach einer niveauvollen, verlässlichen Online-Domina suchen.',
        paragraphs: [
          'Wer im Beruf Entscheidungen trifft, Unternehmen führt oder wirtschaftlich fest im Leben steht, trägt tagsüber viel Verantwortung. Gerade unter diesen Männern ist die Sehnsucht nach bewusster Submission — nach einer klaren, ruhigen Online-Domina, bei der man als devoter Mann oder Sklave wirklich loslassen darf — überraschend weit verbreitet.',
          'Doch die Suche unter dem Stichwort „Domina gesucht“ endet oft in Enttäuschung: laute Klischees, oberflächliche Inszenierungen oder fehlende Verlässlichkeit passen nicht zu einem kultivierten, diskreten Lebensstil. Ob als beruflich stark eingespannter Single, der sich nach echter weiblicher Präsenz sehnt, oder als verheirateter Mann in einer einsamen, sexlosen Ehe — entscheidend sind Vertrauen, Niveau und absolute Diskretion.',
          'Bei FairyRule entsteht Submission nicht durch Härte um ihrer selbst willen, sondern durch verbindliche Regeln, aufmerksame Führung, Keuschhaltung oder Orgasmuskontrolle nach Absprache und transparente Tribute. Alles bleibt klar strukturiert — unterstützt durch persönliche Rückmeldungen, exklusive Audios und die diskrete FairyRealm App.',
          'So entsteht ein verlässlicher Raum im eigenen Alltag, in dem deine devote Seite endlich gesehen, ernst genommen und dauerhaft begleitet wird — ganz ohne Risiko für Beruf, Ruf oder Familie.',
        ],
      },
    ],
  },
  process: {
    kicker: 'Ablauf & Tribute',
    heading: 'Drei klare Schritte bis zum gemeinsamen Start',
    intro:
      'Das Wochenprogramm liegt transparent bei 30 CHF pro Kalenderwoche. Für die Personalisierte Begleitung sowie individuelles Coaching klären wir Umfang und Tribute offen und unverbindlich im Erstgespräch.',
    steps: [
      {
        index: '01',
        title: 'Unverbindlicher Erstkontakt',
        description:
          'Du füllst den Fragebogen aus oder schreibst mir per E-Mail bzw. WhatsApp und schilderst, was du dir wünschst und wie dein Alltag aussieht.',
      },
      {
        index: '02',
        title: 'Persönliches Erstgespräch',
        description:
          'In einem ruhigen Gespräch per Telefon oder Nachricht klären wir Erwartungen, Grenzen, den zeitlichen Rahmen und die passenden Tribute.',
      },
      {
        index: '03',
        title: 'Start mit FairyRealm',
        description:
          'Wenn es auf beiden Seiten passt, erhältst du deinen Zugang zur FairyRealm App sowie deine ersten klaren Regeln, Aufgaben und Check-in-Zeiten.',
      },
    ],
    faqKicker: 'Häufige Fragen',
    faqHeading: 'Kurz & ehrlich beantwortet',
    faqs: [
      {
        id: 'f1',
        question: 'Wie setzen sich die Preise und Tribute zusammen?',
        answer:
          'Das Wochenprogramm kostet transparent 30 CHF pro Kalenderwoche (inkl. 3 Aufgaben, teils selbst bestimmbarer Regeln und Wochenfeedback, ohne täglichen Austausch). Für die Personalisierte Begleitung und individuelles Coaching richten sich die Tribute nach Intensität, Themen und Aufwand — wir klären sie offen und unverbindlich im Erstgespräch.',
      },
      {
        id: 'f2',
        question: 'Wie funktioniert die FairyRealm App?',
        answer:
          'Die FairyRealm App bündelt alles an einem ruhigen, übersichtlichen Ort: deine aktuellen Regeln, anstehende Aufgaben und deine Check-ins. Sie läuft diskret im Browser auf Smartphone und Desktop. Ein Testlogin steht oben im Bereich „FairyRealm“ bereit.',
      },
      {
        id: 'f3',
        question: 'In welchen Sprachen findet die Begleitung statt?',
        answer:
          'Die Kommunikation ist auf Schweizerdeutsch, Hochdeutsch und Englisch möglich – ganz so, wie es für dich am natürlichsten ist.',
      },
      {
        id: 'f4',
        question: 'Wie diskret sind Kontakt und Daten?',
        answer:
          'Diskretion ist selbstverständlich. Anfragen werden vertraulich behandelt und ausschließlich für die direkte Kommunikation mit dir genutzt.',
      },
      {
        id: 'f5',
        question: 'Hilft das Coaching auch bei einer sexlosen oder einsamen Ehe?',
        answer:
          'Ja. Wenn Dein Partner nicht dieselben Vorlieben teilt oder wenig bis gar kein Interesse an gemeinsamer Sexualität hat, Du aber bewusst in der Beziehung bleiben möchtest und Außenbeziehungen nicht infrage kommen, bauen wir gemeinsam eine klare sexuelle Struktur und eine erfüllende sexuelle Beziehung zu Dir selbst auf — das nimmt spürbar Druck aus der Paarbeziehung.',
      },
      {
        id: 'f6',
        question: 'Ich habe eine devote Neigung, aber kaum Erfahrung — passt FairyRule zu mir?',
        answer:
          'Ja. Viele Männer mit devoter Neigung suchen keine oberflächlichen Klischees, Strafen oder Demütigungen, sondern ruhige, respektvolle und verlässliche Online-Führung. Wir klären Deine Wünsche, Grenzen und Dein Tempo ganz unverbindlich im Erstgespräch.',
      },
      {
        id: 'f7',
        question: 'Domina gesucht: Für wen eignet sich eine Online-Domina bzw. virtuelle Begleitung als devoter Mann oder Sklave?',
        answer:
          'FairyRule richtet sich besonders an volljährige, devote Männer — ob Single oder verheiratet, beruflich stark gefordert, einsam oder in einer sexlosen Partnerschaft —, die eine niveauvolle, verlässliche Online-Domina aus der Schweiz suchen. Statt oberflächlicher Klischees stehen bewusste Submission, klare Regeln, Diskretion und echte Präsenz im Vordergrund.',
      },
      {
        id: 'f8',
        question: 'Wie funktionieren Submission, Keuschhaltung, Orgasmuskontrolle und Tribute bei FairyRule?',
        answer:
          'Jede Begleitung — ob enge 1:1-Führung als devoter Mann bzw. Online-Sklave, Wochenprogramm (30 CHF/Woche) oder Coaching mit Keuschhaltung und Orgasmuskontrolle — wird vorab transparent im Erstgespräch vereinbart. Zahlungen erfolgen diskret per Überweisung, TWINT, Revolut oder PayPal (keine Kartenzahlung).',
      },
    ],
  },
  contact: {
    kicker: 'Kontakt',
    heading: 'Erstgespräch & direkter Kontakt',
    intro:
      'Fülle den Fragebogen für das unverbindliche Erstgespräch direkt hier aus — Diskretion und Respekt sind selbstverständlich. Alternativ erreichst du mich jederzeit direkt per E-Mail, Telefon/WhatsApp oder über diskrete Messenger.',
    copyEmailAria: 'E-Mail-Adresse kopieren',
    copyPhoneAria: 'Telefonnummer kopieren',
    messengersHeading: 'Diskrete Messenger',
    copyAriaPrefix: 'Kopieren:',
    copiedLabel: 'Kopiert',
    locationNote: 'E-Mail, Telefon & Messenger · Schweiz · Virtuell & weltweit',
    formHeading: 'Fragebogen für das Erstgespräch',
    formSubline: 'Unverbindlich · Direkt an Cat the Fairy übermittelt',
    openNewTab: 'In neuem Tab öffnen',
    loadingForm: 'Fragebogen wird geladen…',
    iframeTitle: 'FairyRule Fragebogen für das Erstgespräch',
  },
  footer: {
    locationLine: 'Cat the Fairy · Schweiz · Virtuell & weltweit',
    contactLink: 'Kontakt',
    imprint: 'Impressum',
    privacy: 'Datenschutz',
    terms: 'Bedingungen',
    closeAria: 'Fenster schließen',
    imprintBody: [
      'Verantwortlich für den Inhalt: FairyRule / Cat the Fairy, Schweiz.',
      `E-Mail: ${CONTACT_INFO.email} · Telefon: ${CONTACT_INFO.phoneDisplay}`,
      'Alle Inhalte richten sich ausschließlich an volljährige Personen (18+).',
    ],
    privacyBody: [
      'Diskretion hat höchste Priorität. Es werden keine unnötigen Tracking-Dienste eingesetzt.',
      'Daten aus einer Kontaktaufnahme werden ausschließlich zur Bearbeitung deiner persönlichen Anfrage verwendet und nicht an Dritte weitergegeben.',
      'Der Status der abgehakten Aufgaben in der FairyRealm-Vorschau sowie die gewählte Sprache werden lokal in deinem Browser gespeichert.',
    ],
    termsBody: [
      'Alle Angebote, Inhalte und Kommunikationen von FairyRule richten sich ausschließlich an volljährige, urteilsfähige Personen (18+) auf einvernehmlicher Basis.',
      'Virtuelle Begleitung, das Wochenprogramm (30 CHF / Woche) und Coaching dienen der persönlichen Strukturierung und einvernehmlichen BDSM-Dynamik. Sie ersetzen keine medizinische oder psychotherapeutische Behandlung.',
      'Grenzen, Umfang, Ablauf und Tribute werden vor Beginn transparent und gemeinsam im Erstgespräch vereinbart.',
    ],
  },
};

const EN_CONTENT: LocalizedContent = {
  nav: {
    links: [
      { href: '#angebot', label: 'Offerings' },
      { href: '#fairyrealm', label: 'FairyRealm' },
      { href: '#ueber-mich', label: 'About Me' },
      { href: '#einblicke', label: 'Insights' },
      { href: '#audio-bereich', label: 'Audio Login' },
    ],
    cta: 'Consultation',
    ctaMobile: 'Request Consultation',
    switchLabel: 'DE',
    switchAria: 'Sprache auf Deutsch wechseln',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  hero: {
    kicker: 'Virtual Dominance · Strict Control & Cheeky Care',
    headline: 'Welcome to your new order.',
    lead: 'Are you seeking stability in your submission and structure in your desires? I am the woman who recognizes your needs – and guides them. Dominant, experienced, and attentive, I offer you a clear, consistent hand and a voice that leads, challenges, and nurtures you.',
    quote:
      '“Discipline and care are not opposites in my world; they are two sides of the same coin.”',
    primaryCta: 'Request Consultation',
    secondaryCta: 'Explore FairyRealm App',
    maskAlt: 'Delicate black lace mask resting on luminous silver satin',
    philosophyKicker: 'My Philosophy of Dominance',
    philosophyHeading: 'Structure. Presence. Discipline. Connection.',
    philosophyMeta: '15+ Years Experience · Swiss German, German & English',
    philosophyPillars: [
      {
        index: '01',
        title: 'Structure & Presence',
        text: 'Individualized control, disciplining routines, and clear rules tailored to bring real stability into your daily life.',
      },
      {
        index: '02',
        title: 'Discipline & Care',
        text: 'Consistent leadership paired with attentive care and dry humor — challenging, nurturing, and genuinely observant.',
      },
      {
        index: '03',
        title: 'Depth Over Cliché',
        text: 'No cheap insults or shallow humiliation — instead, a thoughtful, respectful exploration of your submissive nature.',
      },
      {
        index: '04',
        title: 'Connection & Direction',
        text: 'A safe space for conscious surrender: you may let go — precisely in the direction I choose.',
      },
    ],
    goalsKicker: 'Achieving Goals with BDSM',
    goalsHeading: 'Dominance as a focused tool for lasting change',
    goalsIntro:
      'Where everyday willpower often fades, a consistent BDSM dynamic creates genuine accountability. Through clear rules, structure, and intentional guidance, we channel your devotion into real-life personal goals — supported by the FairyRealm App.',
    goalAreas: [
      {
        title: 'Healthier Living',
        detail: 'Anchor movement, nutrition, sleep, and dependable daily routines for the long term.',
      },
      {
        title: 'Abstinence & Overcoming Porn Addiction',
        detail:
          'Firm boundaries, regular accountability, and conscious redirection of your energy instead of relapses.',
      },
      {
        title: 'Household Order',
        detail: 'Clear routines, daily discipline, and consistent care for your living space.',
      },
      {
        title: 'Career & Focus',
        detail:
          'End procrastination, follow through on priorities, and move your professional goals forward.',
      },
      {
        title: 'Impulse & Orgasm Control',
        detail: 'Channel desire deliberately and turn self-restraint into focused daily drive.',
      },
      {
        title: 'Personal Life Goals',
        detail:
          'Whatever matters most to you is translated into clear rules, concrete tasks, and steady milestones.',
      },
    ],
  },
  services: {
    kicker: 'Offerings & Pricing',
    heading: 'Three clear formats — at a glance',
    intro:
      'Choose the level of intensity that fits your life and goals: close 1:1 guidance, the structured Weekly Program, or goal-driven Coaching.',
    appIncluded: 'Includes FairyRealm App',
    noObligation: 'No-obligation consultation',
    featuredCta: 'Request consultation',
    cardCta: 'Inquire about format',
    comparisonHeading: 'Compare all three formats side by side',
    comparisonSubline: 'Every format includes access to the FairyRealm App.',
    comparisonRows: [
      {
        label: 'Exchange',
        values: [
          'Daily & personal',
          'Weekly feedback (no daily chat)',
          'Tailored to topic & cadence',
        ],
      },
      {
        label: 'Structure',
        values: [
          'Bespoke rulebook & routines',
          '3 tasks / week + shared rules',
          'Goal plan, rules & reflection',
        ],
      },
      {
        label: 'Ideal for',
        values: [
          'Close, continuous 1:1 leadership',
          'Predictable weekly accountability',
          'Health, abstinence, fulfilling self-sexuality, order & career',
        ],
      },
      {
        label: 'Tributes',
        values: [
          'Individual in consultation',
          '30 CHF / week',
          'Individual by topic & scope',
        ],
      },
    ],
    pillars: [
      {
        index: '01',
        cadenceLabel: 'Daily contact · 1:1',
        title: 'Personalized Guidance',
        priceMain: 'Individual',
        priceSub: 'Discussed in consultation',
        priceLabel: 'Individual · Tributes discussed in consultation',
        summary:
          'Close 1:1 companionship with a bespoke rulebook and dependable daily presence in your routine.',
        details: [
          'Individual, binding rulebook tailored to you',
          'Daily exchange & personal check-ins',
          'Custom tasks & dependable routines',
          'Organized directly inside the FairyRealm App',
        ],
        image: SITE_ASSETS.handcuffsSilk,
        imageAlt: 'Monochrome photograph of handcuffs resting on silk',
        featured: true,
      },
      {
        index: '02',
        cadenceLabel: 'Predictable · Per week',
        title: 'Weekly Program',
        priceMain: '30 CHF',
        priceSub: 'per week',
        priceLabel: '30 CHF / week',
        summary:
          'Clear, predictable weekly structure — reliable guidance and accountability without daily chat.',
        details: [
          '3 tailored tasks every calendar week',
          'Rules you can partly help shape yourself',
          'Personal feedback at the end of each week',
          'No daily chat — focused & clearly budgeted',
        ],
        image: SITE_ASSETS.padlockKey,
        imageAlt: 'Ornate padlock and key on luminous satin',
      },
      {
        index: '03',
        cadenceLabel: 'Goal-focused · BDSM tool',
        title: 'Coaching',
        priceMain: 'Individual',
        priceSub: 'By topic & scope',
        priceLabel: 'Individual · Based on topic & scope',
        summary:
          'Focused coaching for real-life goals — using pleasure control and BDSM as motivating accountability.',
        details: [
          'Learn fulfilling self-sexuality & relieve relationship pressure',
          'Healthier living, abstinence & porn addiction',
          'Household order, career focus & daily habits',
          'Pleasure control & BDSM as effective drive',
        ],
        image: SITE_ASSETS.journalQuill,
        imageAlt: 'Bound leather notebook and feather quill on dark silk',
      },
    ],
    coachingFocus: {
      kicker: '03. Coaching · Focus on Sexuality & Partnership',
      heading: 'Fulfilling sexuality with yourself is something you can learn',
      paragraphs: [
        'Truly satisfying sexuality with yourself does not simply happen on its own — it is something that can be consciously learned, shaped, and cultivated.',
        'Especially when you are in a partnership where your partner does not share the same preferences or has little to no interest in shared sexuality — yet you want to stay in the relationship and outside relationships are out of the question — quiet pressure builds up. A clear sexual structure and developing a good, fulfilling sexual relationship with yourself can help take that pressure off your partnership.',
      ],
      cta: 'Inquire confidentially about Coaching',
    },
  },
  fairyRealm: {
    kicker: 'The Companion App',
    heading: 'FairyRealm — your structured routine at a glance',
    intro:
      'Clean, calm, and visually aligned with your FairyRealm App: rules, tasks, and check-ins stay organized in one discreet place.',
    openApp: 'Open FairyRealm App',
    stillAlt: 'Braided leather resting on luminous satin in monochrome',
    testAccessHeading: 'Web App Demo Login',
    userLabel: 'Username',
    passLabel: 'Password',
    copyHint: 'Click to copy the demo login credentials.',
    previewSummary: (done, total) => `Preview · ${done} of ${total} tasks completed`,
    tabs: [
      { id: 'regeln', label: 'Rules' },
      { id: 'aufgaben', label: 'Tasks' },
      { id: 'checkin', label: 'Check-in' },
    ],
    focusLabel: 'Daily & Weekly Focus',
    focusOptions: ['Calm & focused', 'Balanced', 'Slightly restless'],
    checkinPlaceholder: 'Try writing a short check-in note…',
    checkinSubmit: 'Add note to preview',
    checkinJustNow: 'Just now',
    checkinSavedReply: 'Saved in preview mode.',
    feedbackPrefix: 'Feedback',
    rules: [
      {
        id: 'r1',
        code: 'I',
        title: 'Morning check-in before 08:30',
        note: 'A brief, calm note to begin the day and confirm your focus.',
      },
      {
        id: 'r2',
        code: 'II',
        title: 'Attention before speed',
        note: 'Complete tasks deliberately rather than ticking them off in a rush.',
      },
      {
        id: 'r3',
        code: 'III',
        title: 'Honest evening reflection',
        note: 'What went clearly today, and where is more consistency needed tomorrow?',
      },
      {
        id: 'r4',
        code: 'IV',
        title: 'Respectful communication',
        note: 'Clear words, reliable updates, and no silent solo detours.',
      },
    ],
    tasks: [
      {
        id: 't1',
        title: 'Submit morning check-in',
        cadence: 'Daily',
        due: '08:30',
        defaultDone: true,
      },
      {
        id: 't2',
        title: 'Listen to “Der erste Befehl” in quiet focus',
        cadence: '3× per week',
        due: 'Today, 19:00',
        defaultDone: false,
      },
      {
        id: 't3',
        title: 'Write evening reflection in journal',
        cadence: 'Daily',
        due: '21:30',
        defaultDone: false,
      },
      {
        id: 't4',
        title: 'Prepare weekly review for check-in',
        cadence: 'Weekly',
        due: 'Sunday',
        defaultDone: false,
      },
    ],
    entries: [
      {
        id: 'c1',
        date: 'Today · 08:14',
        focus: 'Calm & focused',
        note: 'Slept well, completed the morning routine on schedule.',
        reply: 'Noted. Keep that exact calm throughout the afternoon.',
      },
      {
        id: 'c2',
        date: 'Yesterday · 21:22',
        focus: 'Balanced',
        note: 'Finished the audio session and settled my thoughts.',
        reply: 'Well done. Same time tomorrow morning as agreed.',
      },
      {
        id: 'c3',
        date: '2 days ago · 08:28',
        focus: 'Slightly restless',
        note: 'Heavy workload today, sticking closely to the set order.',
        reply: 'One step at a time. Check in briefly after your midday meeting.',
      },
    ],
  },
  about: {
    kicker: 'About Me',
    heading: 'Cat the Fairy — consistent, calm, and humorous',
    portraitAlt: 'Cat the Fairy — monochrome editorial portrait',
    paragraphs: [
      'I live in Switzerland, stand firmly in life, and have spent over 15 years as an Online Dominatrix guiding submissive men — whether single or in a committed marriage — who seek greater clarity, structure, and intentional leadership in their submission.',
      'To me, dominance is never about loudness or artificial harshness — it is about reliability, attentiveness, and a sharp instinct for when consistency serves you best, and when a dry smile does even more.',
      'Whether through daily check-ins, guided audio, or the FairyRealm App, the aim is always a calm, discreet framework that fits naturally into your real life.',
    ],
    locationLabel: 'Location',
    locationValue: 'Switzerland · Virtual & worldwide',
    languagesLabel: 'Languages',
    languagesValue: 'Swiss German · German · English',
    experienceLabel: 'Experience',
    experienceValue: 'Over 15 years of practice',
  },
  insights: {
    kicker: 'Audio & Blog',
    heading: 'Voice, reflections, and insights',
    intro:
      'Listen directly to the original German audio recording “Der erste Befehl” or read thoughtful articles on hypnosis, conditioning, and conscious surrender.',
    filterAria: 'Filter insights',
    filters: [
      { id: 'alle', label: 'All' },
      { id: 'audio', label: 'Audio' },
      { id: 'blog', label: 'Blog' },
    ],
    audioBadge: 'Original Audio (DE)',
    audioTitle: 'Der erste Befehl',
    audioSubline: 'Lass Dich fallen · Cat the Fairy',
    audioPlayAria: 'Play Der erste Befehl',
    audioPauseAria: 'Pause audio',
    audioMuteAria: 'Mute audio',
    audioUnmuteAria: 'Unmute audio',
    audioSeekLabel: 'Playback position',
    audioPlayError: 'Playback could not be started. Please try clicking again.',
    audioLoadError: 'The audio file could not be loaded right now.',
    listenLabel: 'Listen',
    pauseLabel: 'Pause',
    readLabel: 'Read',
    blogImageAlt: 'Monochrome editorial artwork from the FairyRule blog',
    modalCloseAria: 'Close article',
    modalFooterText: 'Would you like to discuss this topic personally?',
    modalCta: 'Request Consultation',
    items: [
      {
        id: 'audio-erster-befehl',
        category: 'audio',
        title: 'Der erste Befehl',
        subtitle: 'Let Yourself Go (Original German Audio)',
        meta: 'Audio · Original Recording · Cat the Fairy',
        excerpt:
          'Close your eyes, breathe steadily, and let my voice guide you — an authentic sample of my calm, clear vocal leadership.',
        audioSrc: SITE_ASSETS.derErsteBefehlAudio,
        paragraphs: [
          '“Der erste Befehl – Lass Dich fallen” is Cat the Fairy’s original audio recording.',
          'Within personalized guidance and coaching, bespoke audio impulses can be crafted in German or English around your goals and rhythm.',
        ],
      },
      {
        id: 'blog-hypnose',
        category: 'blog',
        title: 'What erotic hypnosis truly is — and what it is not',
        meta: 'Blog · 5 min read · Psychology',
        excerpt:
          'Far from stage clichés, erotic hypnosis is rooted in trust, focused attention, and the deliberate art of letting go.',
        paragraphs: [
          'Most ideas about hypnosis come from entertainment: loss of control, mysterious tricks, an outside will. In reality, the opposite is true. Without trust, focus, and your conscious consent, nothing happens.',
          'Within a structured dynamic, guided voice acts as a calm frame. It helps quiet the constant noise of everyday decision-making so you can experience genuine presence.',
          'That is why all audio work at FairyRule begins with clear agreements, respect, and a pace that suits you.',
        ],
      },
      {
        id: 'blog-konditionierung',
        category: 'blog',
        title: 'Conditioned focus through clear daily rituals',
        meta: 'Blog · 6 min read · Structure',
        excerpt:
          'Why small, dependable repetitions in everyday life often create deeper change than grand one-off gestures.',
        paragraphs: [
          'Real change rarely arrives through volume. It grows through quiet repetition: a set hour in the morning, a deliberate reflection at night, a clear marker that a chapter begins or closes.',
          'With the FairyRealm App, those rituals become tangible without overwhelming your schedule. Instead of complicated systems, you work with a few unmistakable anchors.',
          'Discipline here never means harshness for its own sake — it means clarity that creates room for true release.',
        ],
      },
      {
        id: 'blog-hingabe',
        category: 'blog',
        title: 'Submission as a conscious choice',
        meta: 'Blog · 4 min read · Dynamic',
        excerpt:
          'Those who carry heavy responsibility professionally rarely want more noise in private — they seek calm, unmistakable guidance.',
        paragraphs: [
          'Many people who choose virtual guidance stand firmly in life and make dozens of demanding decisions every single day.',
          'The freedom of a well-led structure lies in being allowed to hand over part of that inner restlessness — inside a framework agreed upon together.',
          'Reliability, discretion, and dry, honest humor form the foundation of every lasting dynamic.',
        ],
      },
      {
        id: 'blog-sexlose-ehe',
        category: 'blog',
        title: 'Sexless marriage & submissive desires: How clear structure relieves relationship pressure',
        meta: 'Blog · 5 min read · Partnership & Coaching',
        excerpt:
          'When intimacy fades or preferences differ in a committed partnership and outside affairs are not an option, learning fulfilling self-sexuality can bring lasting relief.',
        paragraphs: [
          'Many people in long-term marriages or partnerships experience a quiet loneliness: you care deeply about your partner and share life and responsibilities, yet shared sexuality has faded — or your submissive inclinations have no room in the relationship.',
          'At the same time, leaving the marriage or having an affair is simply not an option. Suppressing that tension for years often creates quiet resentment, guilt, or unspoken pressure on your partner.',
          'Truly fulfilling sexuality with yourself is not automatic — it is something you can consciously learn. Through clear sexual structure, thoughtful rituals, and discreet online guidance, you cultivate a grounded, satisfying relationship with your own desire.',
          'The effect often relieves both partners: unspoken expectations inside the marriage soften, while you honor your submissive side respectfully, privately, and completely online.',
        ],
      },
      {
        id: 'blog-domina-gesucht',
        category: 'blog',
        title: 'Seeking an Online Dominatrix? Discreet submission for submissive men — single or married',
        meta: 'Blog · 5 min read · Submission & Leadership',
        excerpt:
          'Why accomplished, submissive men — single, lonely, or in a sexless marriage — seek a dependable, refined Online Dominatrix in Switzerland.',
        paragraphs: [
          'Men who lead teams, run businesses, or carry substantial daily responsibility often crave the exact opposite in private: conscious submission to a calm, dependable Online Dominatrix where letting go feels safe and earned.',
          'Yet searching for an online mistress or submissive dynamic often leads to loud clichés, shallow theatrics, or inconsistency that simply do not fit a refined, discreet lifestyle. Whether you are a busy single man feeling quiet loneliness or a married man navigating a sexless relationship, reliability and discretion matter most.',
          'At FairyRule, submission is built through clear agreements, attentive leadership, optional chastity or orgasm control, and transparent tributes — supported by personal feedback, bespoke audios, and the discreet FairyRealm App.',
          'The result is a grounded, private space inside your real life where your submissive nature is respected, guided, and held consistently — without ever compromising your career, reputation, or family.',
        ],
      },
    ],
  },
  process: {
    kicker: 'Process & Tributes',
    heading: 'Three clear steps to begin together',
    intro:
      'The Weekly Program is transparently priced at 30 CHF per calendar week. For Personalized Guidance and individual Coaching, we align scope and tributes openly during a no-obligation consultation.',
    steps: [
      {
        index: '01',
        title: 'Initial Inquiry',
        description:
          'Fill out the consultation questionnaire or send a brief message via email or WhatsApp describing what you seek and what your daily life looks like.',
      },
      {
        index: '02',
        title: 'Personal Consultation',
        description:
          'In a calm conversation by phone or message, we clarify expectations, boundaries, scheduling, and fitting tributes.',
      },
      {
        index: '03',
        title: 'Begin with FairyRealm',
        description:
          'Once it feels right on both sides, you receive access to the FairyRealm App along with your initial rules, tasks, and check-in rhythm.',
      },
    ],
    faqKicker: 'Frequently Asked Questions',
    faqHeading: 'Short & honest answers',
    faqs: [
      {
        id: 'f1',
        question: 'How are pricing and tributes structured?',
        answer:
          'The Weekly Program is transparently priced at 30 CHF per calendar week (including 3 tasks, rules you can partly shape, and weekly feedback, without daily messaging). For Personalized Guidance and individual Coaching, tributes depend on intensity, topics, and scope — discussed openly with no obligation during the initial consultation.',
      },
      {
        id: 'f2',
        question: 'How does the FairyRealm App work?',
        answer:
          'The FairyRealm App keeps everything in one calm, discreet place: your active rules, current tasks, and check-ins. It runs smoothly in your browser on mobile and desktop. A demo login is available above in the “FairyRealm” section.',
      },
      {
        id: 'f3',
        question: 'Which languages are available?',
        answer:
          'Communication and guidance are available fluently in English, German, and Swiss German — whichever feels most natural to you.',
      },
      {
        id: 'f4',
        question: 'How discreet are contact and personal data?',
        answer:
          'Discretion is a given. Every inquiry is handled confidentially and used solely for direct communication with you.',
      },
      {
        id: 'f5',
        question: 'Can Coaching also help in a sexless or lonely marriage?',
        answer:
          'Yes. When your partner does not share your preferences or has little to no interest in shared sexuality — yet you want to remain committed without outside affairs — building clear sexual structure and a fulfilling sexual relationship with yourself helps take real pressure off your partnership.',
      },
      {
        id: 'f6',
        question: 'I have submissive inclinations with little experience — is FairyRule right for me?',
        answer:
          'Yes. Many men exploring submissive desires are not looking for clichés, punishments, or humiliation, but for calm, respectful, dependable online guidance. We clarify your boundaries, pace, and wishes with no obligation in the initial consultation.',
      },
      {
        id: 'f7',
        question: 'Seeking an Online Dominatrix: Who is FairyRule best suited for as a submissive man?',
        answer:
          'FairyRule is tailored especially for consenting adult submissive men — whether single or married, carrying high professional responsibility, feeling lonely, or living in a sexless partnership — who want a refined, dependable Online Dominatrix based in Switzerland. Conscious submission, clear rules, discretion, and genuine presence come first.',
      },
      {
        id: 'f8',
        question: 'How do submission, chastity, orgasm control, and tributes work at FairyRule?',
        answer:
          'Every arrangement — whether close 1:1 online guidance, the Weekly Program (30 CHF/week), or Coaching with chastity and orgasm control — is agreed transparently in the initial consultation. Payments are handled discreetly via bank transfer, TWINT, Revolut, or PayPal (no card payments).',
      },
    ],
  },
  contact: {
    kicker: 'Contact',
    heading: 'Consultation & direct contact',
    intro:
      'Complete the consultation questionnaire directly here (you are welcome to reply in English or German) — discretion and respect are guaranteed. You can also reach me directly via email, phone/WhatsApp, or discreet messengers.',
    copyEmailAria: 'Copy email address',
    copyPhoneAria: 'Copy phone number',
    messengersHeading: 'Discreet Messengers',
    copyAriaPrefix: 'Copy',
    copiedLabel: 'Copied',
    locationNote: 'Email, Phone & Messengers · Switzerland · Virtual & worldwide',
    formHeading: 'Initial Consultation Questionnaire',
    formSubline: 'No obligation · Sent directly to Cat the Fairy (English or German welcome)',
    openNewTab: 'Open in new tab',
    loadingForm: 'Loading questionnaire…',
    iframeTitle: 'FairyRule Initial Consultation Questionnaire',
  },
  footer: {
    locationLine: 'Cat the Fairy · Switzerland · Virtual & worldwide',
    contactLink: 'Contact',
    imprint: 'Legal Notice',
    privacy: 'Privacy',
    terms: 'Terms',
    closeAria: 'Close window',
    imprintBody: [
      'Responsible for content: FairyRule / Cat the Fairy, Switzerland.',
      `Email: ${CONTACT_INFO.email} · Phone: ${CONTACT_INFO.phoneDisplay}`,
      'All content and services are strictly intended for consenting adults (18+).',
    ],
    privacyBody: [
      'Discretion is a top priority. No unnecessary third-party tracking services are used.',
      'Information shared during an inquiry is used solely to respond to your personal request and is never shared with third parties.',
      'Your checked preview tasks in the FairyRealm preview and your chosen language preference are stored locally in your browser.',
    ],
    termsBody: [
      'All offerings, content, and communications by FairyRule are strictly intended for consenting adults (18+).',
      'Virtual guidance, the Weekly Program (30 CHF / week), and Coaching support personal structure and consensual BDSM dynamics. They do not replace medical, psychiatric, or psychotherapeutic care.',
      'Boundaries, scope, schedule, and tributes are mutually and transparently agreed upon before starting.',
    ],
  },
};

export function getContent(lang: Language): LocalizedContent {
  return lang === 'en' ? EN_CONTENT : DE_CONTENT;
}
