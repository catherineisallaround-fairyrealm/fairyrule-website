import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  MARKDOWN_PAGES,
  SITE_ORIGIN,
  estimateTokens,
  handleMcpJsonRpc,
  normalizePagePath,
  wantsMarkdown,
} from './agent-content.js';
import { getActiveBannerPayload } from './banner-service.js';
import { handleInquirySubmission } from './inquiry-service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const distDir = path.join(__dirname, 'dist');

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));

// Live promotional banner endpoint backed by published Google Sheet CSV
app.get('/api/banner', async (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=60');
  const payload = await getActiveBannerPayload();
  return res.status(200).json(payload);
});

// Direct website inquiry form submission (sends directly via SMTP)
app.post('/api/inquiry', async (req, res) => {
  const { status, payload } = await handleInquirySubmission(req.body, req.ip);
  return res.status(status).json(payload);
});

// Discovery endpoints with explicit headers & CORS for automated agents
app.get('/robots.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.sendFile(path.join(distDir, 'robots.txt'));
});

app.get('/sitemap.xml', (_req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.sendFile(path.join(distDir, 'sitemap.xml'));
});

app.get('/llms.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.sendFile(path.join(distDir, 'llms.txt'));
});

app.get('/llms-full.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.sendFile(path.join(distDir, 'llms-full.txt'));
});

app.get('/.well-known/mcp/server-card.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.sendFile(path.join(distDir, '.well-known', 'mcp', 'server-card.json'));
});

// Streamable HTTP MCP endpoint referenced by /.well-known/mcp/server-card.json
app.options('/mcp', (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id');
  res.status(204).end();
});

app.get('/mcp', (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json({
    name: 'fairyrule',
    version: '1.0.0',
    transport: 'streamable-http',
    serverCard: `${SITE_ORIGIN}/.well-known/mcp/server-card.json`,
    usage: 'Send JSON-RPC 2.0 POST requests (initialize, tools/list, tools/call, resources/list, resources/read) to this endpoint.',
  });
});

app.post('/mcp', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { status, payload } = handleMcpJsonRpc(req.body);
  if (payload === null) {
    return res.status(status).end();
  }
  return res.status(status).json(payload);
});

// Markdown content negotiation for agents requesting Accept: text/markdown
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }
  const normalized = normalizePagePath(req.path);
  const md = MARKDOWN_PAGES[normalized];
  if (md && wantsMarkdown(req.headers.accept)) {
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    res.setHeader('Vary', 'Accept');
    res.setHeader('X-Markdown-Tokens', String(estimateTokens(md)));
    if (req.method === 'HEAD') {
      return res.status(200).end();
    }
    return res.status(200).send(md);
  }
  return next();
});

app.use(
  '/assets',
  express.static(path.join(distDir, 'assets'), {
    maxAge: '1y',
    immutable: true,
  })
);

app.use(
  express.static(distDir, {
    dotfiles: 'allow',
    index: false,
  })
);

const ROUTE_META = {
  '/about': {
    title: 'Über mich — Cat the Fairy | FairyRule',
    canonical: `${SITE_ORIGIN}/about`,
  },
  '/contact': {
    title: 'Kontakt & Erstgespräch | FairyRule',
    canonical: `${SITE_ORIGIN}/contact`,
  },
  '/terms': {
    title: 'Nutzungsbedingungen / Terms | FairyRule',
    canonical: `${SITE_ORIGIN}/terms`,
  },
  '/privacy': {
    title: 'Datenschutz / Privacy | FairyRule',
    canonical: `${SITE_ORIGIN}/privacy`,
  },
  '/imprint': {
    title: 'Impressum / Legal Notice | FairyRule',
    canonical: `${SITE_ORIGIN}/imprint`,
  },
};

let cachedIndexHtml = null;
function getIndexHtml() {
  if (!cachedIndexHtml) {
    cachedIndexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
  }
  return cachedIndexHtml;
}

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }
  const normalized = normalizePagePath(req.path);
  res.setHeader('Vary', 'Accept');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  let html = getIndexHtml();
  const meta = ROUTE_META[normalized];
  if (meta) {
    html = html
      .replace(/<title>[^<]*<\/title>/, `<title>${meta.title}</title>`)
      .replace(
        /<link rel="canonical" href="[^"]*"\s*\/>/,
        `<link rel="canonical" href="${meta.canonical}" />`
      );
  }

  if (req.method === 'HEAD') {
    return res.status(200).end();
  }
  return res.status(200).send(html);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`FairyRule server listening on port ${PORT}`);
});
