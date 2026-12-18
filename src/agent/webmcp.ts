import { CONTACT_INFO, getContent } from '../data/content';
import type { Language } from '../i18n/LanguageContext';

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
  annotations?: {
    readOnlyHint?: boolean;
  };
  execute: (input: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface ModelContextApi {
  registerTool?: (tool: WebMcpToolDefinition) => void;
  unregisterTool?: (name: string) => void;
  provideContext?: (context: { tools: WebMcpToolDefinition[] }) => void;
}

declare global {
  interface Navigator {
    modelContext?: ModelContextApi;
  }
}

declare module 'react' {
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
  }
}

const REGISTERED_FLAG = '__fairyrule_webmcp_registered__';

function resolveLang(raw: unknown): Language {
  if (raw === 'en' || raw === 'de') return raw;
  const htmlLang = typeof document !== 'undefined' ? document.documentElement.lang : 'de';
  return htmlLang === 'en' ? 'en' : 'de';
}

export function buildWebMcpTools(): WebMcpToolDefinition[] {
  return [
    {
      name: 'get_offerings',
      description:
        'List FairyRule’s three mentorship and coaching formats (Personalisierte Begleitung, Wochenprogramm at 30 CHF/week, Coaching) and included FairyRealm App details.',
      inputSchema: {
        type: 'object',
        properties: {
          lang: {
            type: 'string',
            enum: ['de', 'en'],
            description: 'Response language (de or en). Defaults to current page language.',
          },
        },
      },
      annotations: { readOnlyHint: true },
      execute: (input) => {
        const lang = resolveLang(input?.lang);
        const content = getContent(lang);
        return {
          lang,
          appIncluded: content.services.appIncluded,
          appUrl: CONTACT_INFO.appUrl,
          offerings: content.services.pillars.map((pillar) => ({
            index: pillar.index,
            title: pillar.title,
            price: pillar.priceLabel,
            summary: pillar.summary,
            details: pillar.details,
          })),
        };
      },
    },
    {
      name: 'get_contact_info',
      description:
        'Return Cat the Fairy’s direct contact details: email, phone/WhatsApp, Telegram, TeleGuard, Threema, Signal, consultation questionnaire URL, languages, and Switzerland/worldwide availability.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      annotations: { readOnlyHint: true },
      execute: () => ({
        brand: 'FairyRule',
        operator: 'Cat the Fairy',
        location: 'Switzerland (Virtual & Worldwide)',
        languages: ['Swiss German', 'German', 'English'],
        audience: 'Consenting adults (18+) only',
        email: CONTACT_INFO.email,
        phone: CONTACT_INFO.phoneDisplay,
        phoneHref: `tel:${CONTACT_INFO.phoneHref}`,
        whatsappUrl: 'https://wa.me/41767075005',
        telegram: CONTACT_INFO.telegram,
        telegramUrl: CONTACT_INFO.telegramUrl,
        teleguard: CONTACT_INFO.teleguard,
        threema: CONTACT_INFO.threema,
        threemaUrl: CONTACT_INFO.threemaUrl,
        signal: CONTACT_INFO.signal,
        consultationFormUrl: CONTACT_INFO.intakeFormDirectUrl,
        pages: {
          about: '/about',
          contact: '/contact',
          terms: '/terms',
          privacy: '/privacy',
          imprint: '/imprint',
        },
      }),
    },
    {
      name: 'get_faq',
      description:
        'Retrieve FairyRule’s frequently asked questions and answers about tributes/pricing, the FairyRealm App, languages, and discretion.',
      inputSchema: {
        type: 'object',
        properties: {
          lang: {
            type: 'string',
            enum: ['de', 'en'],
            description: 'Response language (de or en).',
          },
          query: {
            type: 'string',
            description: 'Optional keyword to filter FAQ entries.',
          },
        },
      },
      annotations: { readOnlyHint: true },
      execute: (input) => {
        const lang = resolveLang(input?.lang);
        const query = typeof input?.query === 'string' ? input.query.trim().toLowerCase() : '';
        const faqs = getContent(lang).process.faqs;
        const filtered = query
          ? faqs.filter(
              (item) =>
                item.question.toLowerCase().includes(query) ||
                item.answer.toLowerCase().includes(query)
            )
          : faqs;
        return { lang, count: filtered.length, faqs: filtered };
      },
    },
    {
      name: 'get_fairyrealm_demo',
      description:
        'Return the FairyRealm companion web app URL, public demo credentials, and sample rules and tasks.',
      inputSchema: {
        type: 'object',
        properties: {
          lang: {
            type: 'string',
            enum: ['de', 'en'],
            description: 'Response language (de or en).',
          },
        },
      },
      annotations: { readOnlyHint: true },
      execute: (input) => {
        const lang = resolveLang(input?.lang);
        const realm = getContent(lang).fairyRealm;
        return {
          appUrl: CONTACT_INFO.appUrl,
          demoCredentials: {
            username: CONTACT_INFO.testEmail,
            password: CONTACT_INFO.testPass,
          },
          sampleRules: realm.rules,
          sampleTasks: realm.tasks,
        };
      },
    },
    {
      name: 'navigate_section',
      description:
        'Scroll the FairyRule page to a specific section (angebot, fairyrealm, ueber-mich, einblicke, ablauf, kontakt).',
      inputSchema: {
        type: 'object',
        properties: {
          section: {
            type: 'string',
            enum: ['angebot', 'fairyrealm', 'ueber-mich', 'einblicke', 'ablauf', 'kontakt'],
            description: 'Target section ID on fairyrule.com.',
          },
        },
        required: ['section'],
      },
      execute: (input) => {
        const sectionId = typeof input?.section === 'string' ? input.section : 'angebot';
        const el = typeof document !== 'undefined' ? document.getElementById(sectionId) : null;
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return { navigated: true, section: sectionId };
        }
        return { navigated: false, section: sectionId };
      },
    },
  ];
}

export function registerWebMcpTools(): void {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  const win = window as unknown as Record<string, unknown>;
  if (win[REGISTERED_FLAG]) return;

  const modelContext = navigator.modelContext;
  if (!modelContext) return;

  const tools = buildWebMcpTools();

  try {
    if (typeof modelContext.registerTool === 'function') {
      for (const tool of tools) {
        modelContext.registerTool(tool);
      }
      win[REGISTERED_FLAG] = true;
    } else if (typeof modelContext.provideContext === 'function') {
      modelContext.provideContext({ tools });
      win[REGISTERED_FLAG] = true;
    }
  } catch {
    // Ignore errors from experimental browser implementations
  }
}
