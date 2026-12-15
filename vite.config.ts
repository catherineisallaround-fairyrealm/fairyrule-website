import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {
  MARKDOWN_PAGES,
  SITE_ORIGIN,
  estimateTokens,
  handleMcpJsonRpc,
  normalizePagePath,
  wantsMarkdown,
} from './agent-content.js';
import {getActiveBannerPayload} from './banner-service.js';
import {handleInquirySubmission} from './inquiry-service.js';

function cleanBuildEnv(val: string | undefined): string {
  return String(val ?? '')
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim();
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const web3formsPublicKey = cleanBuildEnv(
    env.VITE_WEB3FORMS_ACCESS_KEY ||
      env.WEB3FORMS_ACCESS_KEY ||
      process.env.VITE_WEB3FORMS_ACCESS_KEY ||
      process.env.WEB3FORMS_ACCESS_KEY
  );
  const bannerSheetPublicUrl = cleanBuildEnv(
    env.VITE_BANNER_SHEET_CSV_URL ||
      env.BANNER_SHEET_CSV_URL ||
      process.env.VITE_BANNER_SHEET_CSV_URL ||
      process.env.BANNER_SHEET_CSV_URL
  );

  return {
    define: {
      __WEB3FORMS_KEY__: JSON.stringify(web3formsPublicKey),
      __BANNER_SHEET_URL__: JSON.stringify(bannerSheetPublicUrl),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'fairyrule-agent-dev-middleware',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const urlPath = (req.url || '/').split('?')[0];

            if (urlPath === '/api/banner' && req.method === 'GET') {
              getActiveBannerPayload()
                .then((payload) => {
                  res.statusCode = 200;
                  res.setHeader('Content-Type', 'application/json; charset=utf-8');
                  res.setHeader('Cache-Control', 'public, max-age=60');
                  res.end(JSON.stringify(payload));
                })
                .catch(() => {
                  res.statusCode = 200;
                  res.setHeader('Content-Type', 'application/json; charset=utf-8');
                  res.end(JSON.stringify({configured: false, banner: null, banners: []}));
                });
              return;
            }

            if (urlPath === '/api/inquiry' && req.method === 'POST') {
              let raw = '';
              let tooLarge = false;
              req.on('data', (chunk) => {
                raw += chunk;
                if (raw.length > 65536) {
                  tooLarge = true;
                }
              });
              req.on('end', () => {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                if (tooLarge) {
                  res.statusCode = 413;
                  res.end(JSON.stringify({ok: false, message: 'Payload too large'}));
                  return;
                }
                let parsed = null;
                try {
                  parsed = JSON.parse(raw || '{}');
                } catch {
                  res.statusCode = 400;
                  res.end(JSON.stringify({ok: false, message: 'Invalid JSON'}));
                  return;
                }
                const ip =
                  (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ||
                  req.socket?.remoteAddress ||
                  'dev';
                handleInquirySubmission(parsed, ip)
                  .then(({status, payload}) => {
                    res.statusCode = status;
                    res.end(JSON.stringify(payload));
                  })
                  .catch(() => {
                    res.statusCode = 500;
                    res.end(JSON.stringify({ok: false, message: 'Server error'}));
                  });
              });
              return;
            }

            if (urlPath === '/mcp') {
              res.setHeader('Access-Control-Allow-Origin', '*');
              if (req.method === 'OPTIONS') {
                res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
                res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept, Mcp-Session-Id');
                res.statusCode = 204;
                res.end();
                return;
              }
              if (req.method === 'GET') {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.end(
                  JSON.stringify({
                    name: 'fairyrule',
                    version: '1.0.0',
                    transport: 'streamable-http',
                    serverCard: `${SITE_ORIGIN}/.well-known/mcp/server-card.json`,
                  })
                );
                return;
              }
              if (req.method === 'POST') {
                let raw = '';
                req.on('data', (chunk) => {
                  raw += chunk;
                });
                req.on('end', () => {
                  try {
                    const parsed = JSON.parse(raw || '{}');
                    const {status, payload} = handleMcpJsonRpc(parsed);
                    res.statusCode = status;
                    if (payload === null) {
                      res.end();
                      return;
                    }
                    res.setHeader('Content-Type', 'application/json; charset=utf-8');
                    res.end(JSON.stringify(payload));
                  } catch {
                    res.statusCode = 400;
                    res.setHeader('Content-Type', 'application/json; charset=utf-8');
                    res.end(
                      JSON.stringify({
                        jsonrpc: '2.0',
                        id: null,
                        error: {code: -32700, message: 'Parse error'},
                      })
                    );
                  }
                });
                return;
              }
            }

            if (req.method === 'GET' || req.method === 'HEAD') {
              const normalized = normalizePagePath(urlPath);
              const md = (MARKDOWN_PAGES as Record<string, string>)[normalized];
              if (md && wantsMarkdown(req.headers.accept)) {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
                res.setHeader('Vary', 'Accept');
                res.setHeader('X-Markdown-Tokens', String(estimateTokens(md)));
                res.end(req.method === 'HEAD' ? '' : md);
                return;
              }
            }

            next();
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
