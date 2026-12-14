import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  GoogleGenAI,
  ThinkingLevel,
  ImageTask,
  Background,
} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Read public Firebase Web API key from firebase-applet-config.json for ID token verification
function getFirebaseWebApiKey(): string | null {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      return typeof parsed.apiKey === 'string' ? parsed.apiKey : null;
    }
  } catch {
    // Ignore config read error
  }
  return null;
}

async function verifyFirebaseBearerToken(req: Request): Promise<{ uid: string; email?: string } | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096) {
    return null;
  }

  const apiKey = getFirebaseWebApiKey();
  if (!apiKey) {
    return null;
  }

  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!response.ok) {
      return null;
    }
    const data = (await response.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.localId) {
      return null;
    }
    return { uid: user.localId, email: user.email };
  } catch {
    return null;
  }
}

function createImageBetaClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      apiVersion: 'v1beta',
      timeout: 300_000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getBaseUrl(req: Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  // SEO: robots.txt
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        '',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  // SEO: sitemap.xml
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const routes = [
      { loc: '/', priority: '1.0', changefreq: 'weekly' },
      { loc: '/about', priority: '0.8', changefreq: 'monthly' },
      { loc: '/services', priority: '0.9', changefreq: 'monthly' },
      { loc: '/projects', priority: '0.9', changefreq: 'weekly' },
      { loc: '/blog', priority: '0.8', changefreq: 'weekly' },
      { loc: '/contact', priority: '0.8', changefreq: 'monthly' },
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${baseUrl}${route.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  });

  // Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // Nano Banana 3 Layered SVG Generation (v1beta, single-turn, no tools)
  app.post('/api/media/generate-layered-svg', async (req: Request, res: Response) => {
    const verifiedUser = await verifyFirebaseBearerToken(req);
    if (!verifiedUser) {
      res.status(401).json({
        error: 'Sign in with Google inside the Admin Dashboard to use server-side Nano Banana 3 generation.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Add a billing-enabled API key in Settings > Secrets.',
      });
      return;
    }

    const { prompt, aspectRatio } = req.body ?? {};
    if (typeof prompt !== 'string' || prompt.trim().length < 3 || prompt.length > 1000) {
      res.status(400).json({ error: 'Prompt must be between 3 and 1000 characters.' });
      return;
    }

    const allowedRatios = ['1:1', '4:3', '16:9', '3:4', '3:2', '2:3'] as const;
    const safeRatio = allowedRatios.includes(aspectRatio) ? aspectRatio : '16:9';

    try {
      const imageBetaAi = createImageBetaClient();
      const response = await imageBetaAi.models.generateContent({
        model: 'gemini-nano-banana-3',
        contents: {
          parts: [
            {
              text: `${prompt.trim()}. Clean architectural vector graphic with clearly organized <g> layer groups and editable <text> labels.`,
            },
          ],
        },
        config: {
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MEDIUM,
          },
          imageConfig: {
            task: ImageTask.SVG_LAYERING,
            aspectRatio: safeRatio,
          },
        },
      });

      let svg = '';
      let previewDataUrl = '';

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.thought) continue;
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? '';
          if (mime === 'image/svg+xml') {
            svg = Buffer.from(part.inlineData.data, 'base64').toString('utf-8');
          } else if (mime.startsWith('image/')) {
            previewDataUrl = `data:${mime};base64,${part.inlineData.data}`;
          }
        }
      }

      if (!svg) {
        res.status(502).json({
          error: 'Model response did not contain an image/svg+xml layered vector part.',
        });
        return;
      }

      res.json({ svg, previewDataUrl });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      const status =
        message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('403') || message.includes('PERMISSION_DENIED')
            ? 403
            : 500;
      const guidance =
        status === 429 || status === 403
          ? 'Nano Banana 3 requires a billing-enabled Gemini API key in Settings > Secrets.'
          : 'Failed to generate layered SVG with Nano Banana 3.';
      res.status(status).json({ error: `${guidance} (${message})` });
    }
  });

  // Nano Banana 3 Raster / Transparent Cutout Image Generation
  app.post('/api/media/generate-image', async (req: Request, res: Response) => {
    const verifiedUser = await verifyFirebaseBearerToken(req);
    if (!verifiedUser) {
      res.status(401).json({
        error: 'Sign in with Google inside the Admin Dashboard to use server-side Nano Banana 3 image generation.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Add a billing-enabled API key in Settings > Secrets.',
      });
      return;
    }

    const { prompt, aspectRatio, transparent } = req.body ?? {};
    if (typeof prompt !== 'string' || prompt.trim().length < 3 || prompt.length > 1000) {
      res.status(400).json({ error: 'Prompt must be between 3 and 1000 characters.' });
      return;
    }

    const allowedRatios = ['1:1', '4:3', '16:9', '3:4'] as const;
    const safeRatio = allowedRatios.includes(aspectRatio) ? aspectRatio : '4:3';

    try {
      const imageBetaAi = createImageBetaClient();
      const response = await imageBetaAi.models.generateContent({
        model: 'gemini-nano-banana-3',
        contents: {
          parts: [{ text: prompt.trim() }],
        },
        config: {
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MEDIUM,
          },
          imageConfig: {
            aspectRatio: safeRatio,
            imageSize: '1K',
            ...(transparent ? { background: Background.TRANSPARENT } : {}),
          },
        },
      });

      let imageDataUrl = '';
      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.thought) continue;
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? 'image/png';
          imageDataUrl = `data:${mime};base64,${part.inlineData.data}`;
          break;
        }
      }

      if (!imageDataUrl) {
        res.status(502).json({ error: 'No image output returned by Nano Banana 3.' });
        return;
      }

      res.json({ imageDataUrl });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      const status =
        message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('403') || message.includes('PERMISSION_DENIED')
            ? 403
            : 500;
      const guidance =
        status === 429 || status === 403
          ? 'Nano Banana 3 requires a billing-enabled Gemini API key in Settings > Secrets.'
          : 'Failed to generate image with Nano Banana 3.';
      res.status(status).json({ error: `${guidance} (${message})` });
    }
  });

  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`S.K. Construction server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
