import nodemailer from 'nodemailer';

const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map();

function pruneRateBuckets(now) {
  if (rateBuckets.size < 200) return;
  for (const [key, timestamps] of rateBuckets.entries()) {
    const fresh = timestamps.filter((t) => now - t < RATE_WINDOW_MS);
    if (fresh.length === 0) {
      rateBuckets.delete(key);
    } else {
      rateBuckets.set(key, fresh);
    }
  }
}

function isRateLimited(ipKey) {
  const now = Date.now();
  pruneRateBuckets(now);
  const existing = (rateBuckets.get(ipKey) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (existing.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ipKey, existing);
    return true;
  }
  existing.push(now);
  rateBuckets.set(ipKey, existing);
  return false;
}

function cleanEnvValue(raw) {
  return String(raw ?? '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

function cleanShort(val, max = 300) {
  return String(val ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function cleanParagraph(val, max = 3000) {
  return String(val ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, max);
}

function cleanList(val, maxItems = 30, maxLen = 120) {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => cleanShort(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function stripHeaderBreaks(val) {
  return String(val ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

function isValidEmail(val) {
  return /^[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@]{2,63}$/.test(val);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function validateInquiryPayload(raw) {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Ungültige Anfrage.' };
  }

  // Honeypot field: bots fill hidden inputs
  if (cleanShort(raw.website, 100).length > 0) {
    return { valid: true, honeypot: true };
  }

  const data = {
    lang: raw.lang === 'en' ? 'en' : 'de',
    name: cleanShort(raw.name, 160),
    email: cleanShort(raw.email, 200),
    age: cleanShort(raw.age, 40),
    location: cleanShort(raw.location, 200),
    languagePref: cleanShort(raw.languagePref, 80),
    contactMethods: cleanList(raw.contactMethods, 10),
    contactDetails: cleanShort(raw.contactDetails, 300),
    discretion: cleanShort(raw.discretion, 120),
    lookingFor: cleanList(raw.lookingFor, 12),
    goals: cleanParagraph(raw.goals, 3000),
    lifeAreas: cleanList(raw.lifeAreas, 12),
    experience: cleanShort(raw.experience, 100),
    interests: cleanList(raw.interests, 30),
    interestsOther: cleanShort(raw.interestsOther, 300),
    explore: cleanParagraph(raw.explore, 3000),
    hardLimits: cleanParagraph(raw.hardLimits, 3000),
    budget: cleanShort(raw.budget, 80),
    duration: cleanShort(raw.duration, 80),
    dailyTime: cleanShort(raw.dailyTime, 80),
    feedbackFrequency: cleanShort(raw.feedbackFrequency, 80),
    anythingElse: cleanParagraph(raw.anythingElse, 3000),
    foundVia: cleanShort(raw.foundVia, 100),
    confirmAge18: raw.confirmAge18 === true,
    confirmHonest: raw.confirmHonest === true,
    confirmOnlineOnly: raw.confirmOnlineOnly === true,
    confirmConfidential: raw.confirmConfidential === true,
  };

  if (!data.name) {
    return { valid: false, error: 'Bitte gib Deinen Namen oder ein Pseudonym an.' };
  }
  if (!data.email || !isValidEmail(data.email)) {
    return { valid: false, error: 'Bitte gib eine gültige E-Mail-Adresse an.' };
  }
  if (!data.age) {
    return { valid: false, error: 'Bitte gib Dein Alter an.' };
  }
  const numericAge = Number.parseInt(data.age, 10);
  if (!Number.isNaN(numericAge) && numericAge < 18) {
    return {
      valid: false,
      error: 'Das Angebot richtet sich ausschließlich an volljährige Personen (18+).',
    };
  }
  if (
    !data.confirmAge18 ||
    !data.confirmHonest ||
    !data.confirmOnlineOnly ||
    !data.confirmConfidential
  ) {
    return {
      valid: false,
      error: 'Bitte bestätige alle vier Pflichtangaben im Abschnitt Abschluss.',
    };
  }

  return { valid: true, honeypot: false, data };
}

export function buildInquiryEmailContent(data) {
  const dash = '—';
  const joinOrDash = (arr) => (arr.length > 0 ? arr.join(', ') : dash);
  const interestsFormatted = [
    ...data.interests,
    ...(data.interestsOther ? [`Andere: ${data.interestsOther}`] : []),
  ];

  const sections = [
    {
      heading: '1. Persönliche Angaben',
      rows: [
        ['1. Name oder Pseudonym', data.name],
        ['2. E-Mail & Alter', `${data.email} · Alter: ${data.age}`],
        ['3. Wohnort und Land', data.location || dash],
        ['4. Sprache', data.languagePref || dash],
      ],
    },
    {
      heading: '2. Kontakt',
      rows: [
        ['5. Bevorzugte Kontaktwege', joinOrDash(data.contactMethods)],
        ['6. Kontaktdaten & Zeiten', data.contactDetails || dash],
        ['7. Diskretion', data.discretion || dash],
      ],
    },
    {
      heading: '3. Wünsche und Ziele',
      rows: [
        ['8. Was suchst Du bei Fairyrule?', joinOrDash(data.lookingFor)],
        ['9. Ziele und Erwartungen', data.goals || dash],
        ['10. Lebensbereiche', joinOrDash(data.lifeAreas)],
      ],
    },
    {
      heading: '4. BDSM, Vorlieben und Grenzen',
      rows: [
        ['11. BDSM Erfahrung', data.experience || dash],
        ['12. Interessen', joinOrDash(interestsFormatted)],
        ['13. Was möchtest Du erkunden?', data.explore || dash],
        ['14. Absolute Tabus und Grenzen', data.hardLimits || dash],
      ],
    },
    {
      heading: '5. Zusammenarbeit und Budget',
      rows: [
        ['15. Monatliches Budget', data.budget || dash],
        ['16. Gewünschte Dauer', data.duration || dash],
        ['17. Täglicher Zeitaufwand', data.dailyTime || dash],
        ['18. Gewünschte Rückmeldungen', data.feedbackFrequency || dash],
      ],
    },
    {
      heading: '6. Abschluss',
      rows: [
        ['19. Was sollte ich sonst wissen?', data.anythingElse || dash],
        ['20. Wie hast Du Fairyrule gefunden?', data.foundVia || dash],
        [
          '21. Bestätigung',
          '18+ bestätigt · Ehrliche Angaben · Reines Onlineangebot akzeptiert · Vertrauliche Verarbeitung akzeptiert',
        ],
      ],
    },
  ];

  const textLines = [
    'FAIRYRULE — Neues Persönliches Profil & Vorlieben',
    `Eingegangen: ${new Date().toISOString()} (Formular-Sprache: ${data.lang.toUpperCase()})`,
    '',
  ];

  for (const sec of sections) {
    textLines.push(`=== ${sec.heading} ===`);
    for (const [label, value] of sec.rows) {
      textLines.push(`${label}: ${value}`);
    }
    textLines.push('');
  }

  const htmlSections = sections
    .map(
      (sec) => `
      <h2 style="font-family:Georgia,serif;font-size:17px;color:#5B21B6;margin:24px 0 10px;border-bottom:1px solid #E5DFF0;padding-bottom:6px;">
        ${escapeHtml(sec.heading)}
      </h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;line-height:1.55;">
        ${sec.rows
          .map(
            ([label, value]) => `
          <tr>
            <td style="padding:7px 12px 7px 0;color:#6E6580;vertical-align:top;width:36%;font-weight:600;">${escapeHtml(label)}</td>
            <td style="padding:7px 0;color:#1D162B;vertical-align:top;white-space:pre-wrap;">${escapeHtml(value)}</td>
          </tr>`
          )
          .join('')}
      </table>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="de">
  <body style="margin:0;padding:24px;background:#FAF9FC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#1D162B;">
    <div style="max-width:680px;margin:0 auto;background:#FFFFFF;border:1px solid #E5DFF0;padding:28px 32px;">
      <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.14em;color:#9A6F28;text-transform:uppercase;">FairyRule · Neues Profil</p>
      <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:24px;color:#1D162B;">Persönliches Profil &amp; Vorlieben</h1>
      <p style="margin:0 0 18px;font-size:13px;color:#584F68;">Von <strong>${escapeHtml(data.name)}</strong> (${escapeHtml(data.email)})</p>
      ${htmlSections}
    </div>
  </body>
</html>`;

  const subject = stripHeaderBreaks(`FairyRule Profil-Anfrage: ${data.name}`).slice(0, 160);

  return {
    subject,
    text: textLines.join('\n'),
    html,
  };
}

async function sendViaResend({ apiKey, fromEmail, toEmail, replyTo, subject, text, html }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: `FairyRule Website <${stripHeaderBreaks(fromEmail)}>`,
      to: [stripHeaderBreaks(toEmail)],
      reply_to: replyTo || undefined,
      subject,
      text,
      html,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    const err = new Error(`RESEND_HTTP_${response.status}`);
    err.code = 'RESEND_FAILED';
    throw err;
  }
}

async function sendViaSmtpAttempt({ host, port, secure, user, pass, fromEmail, toEmail, replyTo, subject, text, html }) {
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 7000,
    greetingTimeout: 7000,
    socketTimeout: 10000,
  });

  await transporter.sendMail({
    from: `FairyRule Website <${stripHeaderBreaks(fromEmail)}>`,
    to: stripHeaderBreaks(toEmail),
    replyTo: replyTo || undefined,
    subject,
    text,
    html,
  });
}

function classifySmtpError(err) {
  const code = String(err?.code || '').toUpperCase();
  const responseCode = Number(err?.responseCode || 0);
  if (code === 'EAUTH' || responseCode === 535 || responseCode === 534) {
    return {
      code: 'SMTP_AUTH_FAILED',
      message:
        'Anmeldung am Mailserver fehlgeschlagen (bitte SMTP_USER und SMTP_PASS prüfen). Du kannst Deine Angaben alternativ unten direkt per E-Mail absenden.',
    };
  }
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
    return {
      code: 'SMTP_HOST_NOT_FOUND',
      message:
        'Der konfigurierte Mailserver (SMTP_HOST) konnte nicht gefunden werden. Du kannst Deine Angaben alternativ unten direkt per E-Mail absenden.',
    };
  }
  if (code === 'ETIMEDOUT' || code === 'ECONNECTION' || code === 'ECONNREFUSED' || code === 'ESOCKET') {
    return {
      code: 'SMTP_CONNECTION_FAILED',
      message:
        'Der Mailserver war über SMTP gerade nicht erreichbar (Port ggf. blockiert). Du kannst Deine Angaben unten direkt per E-Mail absenden.',
    };
  }
  return {
    code: 'SMTP_SEND_FAILED',
    message:
      'Der E-Mail-Versand ist gerade fehlgeschlagen. Du kannst Deine Angaben unten direkt per E-Mail an cat@fairyrule.com senden.',
  };
}

export async function handleInquirySubmission(rawBody, clientIp = 'unknown') {
  const check = validateInquiryPayload(rawBody);
  if (!check.valid) {
    return { status: 400, payload: { ok: false, code: 'VALIDATION_ERROR', message: check.error } };
  }

  if (check.honeypot) {
    return { status: 200, payload: { ok: true } };
  }

  if (isRateLimited(String(clientIp || 'unknown'))) {
    return {
      status: 429,
      payload: {
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Zu viele Anfragen in kurzer Zeit. Bitte versuche es in einigen Minuten erneut.',
      },
    };
  }

  const web3formsKey = cleanEnvValue(process.env.WEB3FORMS_ACCESS_KEY);
  const resendApiKey = cleanEnvValue(process.env.RESEND_API_KEY);
  const smtpHost = cleanEnvValue(process.env.SMTP_HOST);
  const smtpPort = Number(cleanEnvValue(process.env.SMTP_PORT) || 465);
  const smtpUser = cleanEnvValue(process.env.SMTP_USER);
  const smtpPass = String(process.env.SMTP_PASS || '');
  const toEmail = cleanEnvValue(process.env.INQUIRY_TO_EMAIL) || 'cat@fairyrule.com';
  const fromEmail =
    cleanEnvValue(process.env.INQUIRY_FROM_EMAIL) || smtpUser || 'cat@fairyrule.com';
  const replyTo = isValidEmail(check.data.email) ? stripHeaderBreaks(check.data.email) : undefined;

  const { subject, text, html } = buildInquiryEmailContent(check.data);

  // Path 1: HTTPS email API via Resend (server-side)
  if (resendApiKey) {
    try {
      await sendViaResend({
        apiKey: resendApiKey,
        fromEmail,
        toEmail,
        replyTo,
        subject,
        text,
        html,
      });
      return { status: 200, payload: { ok: true } };
    } catch (err) {
      console.error('[inquiry] Resend failed:', err?.code || err?.message);
    }
  }

  // Path 2: Web3Forms (public form access key; submitted from browser to satisfy Cloudflare)
  if (web3formsKey) {
    return {
      status: 200,
      payload: {
        ok: true,
        clientDelivery: 'web3forms',
        web3forms: {
          access_key: web3formsKey,
          subject,
          from_name: `FairyRule (${stripHeaderBreaks(check.data.name)})`,
          email: replyTo || 'noreply@fairyrule.com',
          replyto: replyTo || undefined,
          message: text,
        },
      },
    };
  }

  // Path 2: SMTP (with automatic fallback between port 465 SSL and port 587 STARTTLS)
  if (!smtpHost || !smtpUser || !smtpPass) {
    return {
      status: 503,
      payload: {
        ok: false,
        code: 'SMTP_NOT_CONFIGURED',
        message:
          'Der automatische E-Mail-Versand auf dem Server ist noch nicht eingerichtet. Du kannst Deine Angaben unten direkt per E-Mail absenden.',
      },
    };
  }

  const primarySecure =
    process.env.SMTP_SECURE !== undefined
      ? cleanEnvValue(process.env.SMTP_SECURE) === 'true'
      : smtpPort === 465;

  try {
    await sendViaSmtpAttempt({
      host: smtpHost,
      port: smtpPort,
      secure: primarySecure,
      user: smtpUser,
      pass: smtpPass,
      fromEmail,
      toEmail,
      replyTo,
      subject,
      text,
      html,
    });
    return { status: 200, payload: { ok: true } };
  } catch (primaryErr) {
    const primaryCode = String(primaryErr?.code || '').toUpperCase();
    console.error(
      '[inquiry] Primary SMTP failed:',
      primaryCode,
      primaryErr?.responseCode || '',
      `host=${smtpHost} port=${smtpPort}`
    );

    // Retry alternate standard SMTP port if connection/TLS failed
    const isConnErr =
      primaryCode === 'ETIMEDOUT' ||
      primaryCode === 'ECONNECTION' ||
      primaryCode === 'ECONNREFUSED' ||
      primaryCode === 'ESOCKET';

    if (isConnErr && (smtpPort === 465 || smtpPort === 587)) {
      const altPort = smtpPort === 465 ? 587 : 465;
      try {
        await sendViaSmtpAttempt({
          host: smtpHost,
          port: altPort,
          secure: altPort === 465,
          user: smtpUser,
          pass: smtpPass,
          fromEmail,
          toEmail,
          replyTo,
          subject,
          text,
          html,
        });
        return { status: 200, payload: { ok: true } };
      } catch (altErr) {
        console.error(
          '[inquiry] Fallback SMTP failed:',
          altErr?.code || '',
          altErr?.responseCode || '',
          `host=${smtpHost} port=${altPort}`
        );
        const info = classifySmtpError(altErr);
        return { status: 502, payload: { ok: false, ...info } };
      }
    }

    const info = classifySmtpError(primaryErr);
    return { status: 502, payload: { ok: false, ...info } };
  }
}
