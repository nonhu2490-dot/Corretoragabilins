import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { put } from '@vercel/blob';

const ROOT_DIR = process.cwd();
export const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');

const MAX_BODY_BYTES = 20 * 1024 * 1024;

interface AuthedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

type JsonRequest = IncomingMessage & {
  body?: unknown;
  user?: AuthedUser;
};

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function getFirebaseApiKey(): string {
  const candidates = [
    path.resolve(ROOT_DIR, 'firebase-applet-config.json'),
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'firebase-applet-config.json'),
  ];
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const parsed = JSON.parse(fs.readFileSync(candidate, 'utf-8')) as { apiKey?: string };
        if (parsed.apiKey) return parsed.apiKey;
      }
    } catch {
      // Try next candidate
    }
  }
  return process.env.VITE_FIREBASE_API_KEY || '';
}

async function readJsonBody<T extends Record<string, unknown>>(req: JsonRequest): Promise<T> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as T;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as T;
  }

  return new Promise<T>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer | string) => {
      const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
      totalBytes += buf.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('Corpo da requisição excedeu o limite máximo permitido.'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8').trim();
        resolve((raw ? JSON.parse(raw) : {}) as T);
      } catch {
        reject(new Error('JSON inválido no corpo da requisição.'));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

async function verifyFirebaseUser(req: JsonRequest, res: ServerResponse): Promise<AuthedUser | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendJson(res, 401, { error: 'Autenticação obrigatória.' });
    return null;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 8192) {
    sendJson(res, 401, { error: 'Token inválido.' });
    return null;
  }

  const firebaseApiKey = getFirebaseApiKey();
  if (!firebaseApiKey) {
    sendJson(res, 500, { error: 'Configuração Firebase indisponível.' });
    return null;
  }

  try {
    const verifyRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      },
    );

    if (!verifyRes.ok) {
      sendJson(res, 401, { error: 'Sessão expirada ou inválida.' });
      return null;
    }

    const data = (await verifyRes.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
        providerUserInfo?: Array<{ providerId?: string }>;
      }>;
    };
    const user = data.users?.[0];
    const isPasswordAdmin =
      Boolean(user?.email) &&
      user!.email!.toLowerCase() === 'admin@x.com' &&
      Array.isArray(user?.providerUserInfo) &&
      user!.providerUserInfo!.some((p) => p.providerId === 'password');

    if (!user?.localId || !user.email || (!user.emailVerified && !isPasswordAdmin)) {
      sendJson(res, 403, { error: 'Conta não verificada para esta operação.' });
      return null;
    }

    return {
      uid: user.localId,
      email: user.email,
      emailVerified: Boolean(user.emailVerified || isPasswordAdmin),
    };
  } catch {
    sendJson(res, 401, { error: 'Falha ao validar credenciais.' });
    return null;
  }
}

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada no servidor.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ALLOWED_UPLOAD_HOSTS = new Set([
  'public.blob.vercel-storage.com',
  'firebasestorage.googleapis.com',
  'storage.googleapis.com',
]);

function isPrivateOrBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower === '169.254.169.254' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|169\.254\.)/.test(lower)) {
    return true;
  }
  return false;
}

async function resolveImageToInlinePart(
  source: string,
): Promise<{ inlineData: { mimeType: string; data: string } } | null> {
  if (!source || typeof source !== 'string') return null;

  if (source.startsWith('data:image/')) {
    const match = source.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return null;
    return { inlineData: { mimeType: match[1], data: match[2] } };
  }

  if (source.startsWith('/uploads/')) {
    const fileName = path.basename(source);
    const resolved = path.resolve(UPLOADS_DIR, fileName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      return null;
    }
    const ext = path.extname(resolved).toLowerCase();
    const mimeType =
      ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    const data = fs.readFileSync(resolved).toString('base64');
    return { inlineData: { mimeType, data } };
  }

  if (source.startsWith('/src/assets/images/')) {
    const assetsDir = path.resolve(ROOT_DIR, 'src/assets/images');
    const fileName = path.basename(source);
    const resolved = path.resolve(assetsDir, fileName);
    if (!resolved.startsWith(assetsDir + path.sep) || !fs.existsSync(resolved)) {
      return null;
    }
    const data = fs.readFileSync(resolved).toString('base64');
    return { inlineData: { mimeType: 'image/jpeg', data } };
  }

  try {
    const parsed = new URL(source);
    if (parsed.protocol !== 'https:') return null;
    if (isPrivateOrBlockedHost(parsed.hostname)) return null;
    const isAllowedBlob =
      ALLOWED_UPLOAD_HOSTS.has(parsed.hostname) ||
      parsed.hostname.endsWith('.public.blob.vercel-storage.com');
    if (!isAllowedBlob) return null;

    const resp = await fetch(parsed.toString());
    if (!resp.ok) return null;
    const contentType = resp.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) return null;
    const arrayBuffer = await resp.arrayBuffer();
    if (arrayBuffer.byteLength > 10 * 1024 * 1024) return null;
    return {
      inlineData: {
        mimeType: contentType.split(';')[0],
        data: Buffer.from(arrayBuffer).toString('base64'),
      },
    };
  } catch {
    return null;
  }
}

export async function handleHealth(_req: JsonRequest, res: ServerResponse): Promise<void> {
  sendJson(res, 200, {
    ok: true,
    storage: process.env.BLOB_READ_WRITE_TOKEN ? 'vercel-blob' : 'local-uploads',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
}

export async function handleUpload(req: JsonRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Método não permitido.' });
    return;
  }

  const user = await verifyFirebaseUser(req, res);
  if (!user) return;

  try {
    const body = await readJsonBody<{
      fileName?: string;
      mimeType?: string;
      base64Data?: string;
    }>(req);

    const allowedMimes = new Set([
      'image/jpeg',
      'image/png',
      'image/webp',
      'video/mp4',
      'video/webm',
    ]);

    if (!body.mimeType || !allowedMimes.has(body.mimeType)) {
      sendJson(res, 400, { error: 'Formato de arquivo não suportado.' });
      return;
    }
    if (!body.base64Data || typeof body.base64Data !== 'string') {
      sendJson(res, 400, { error: 'Conteúdo do arquivo ausente.' });
      return;
    }

    const cleanBase64 = body.base64Data.includes(',')
      ? body.base64Data.split(',')[1]
      : body.base64Data;
    const buffer = Buffer.from(cleanBase64, 'base64');

    if (buffer.byteLength === 0 || buffer.byteLength > 15 * 1024 * 1024) {
      sendJson(res, 400, { error: 'Arquivo deve ter até 15 MB.' });
      return;
    }

    const extMap: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'video/mp4': '.mp4',
      'video/webm': '.webm',
    };
    const safeBase = (body.fileName || 'midia')
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 48);
    const uniqueName = `${safeBase}-${crypto.randomUUID().slice(0, 8)}${extMap[body.mimeType]}`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`launches/${uniqueName}`, buffer, {
        access: 'public',
        contentType: body.mimeType,
        token: process.env.BLOB_READ_WRITE_TOKEN,
      });
      sendJson(res, 200, { url: blob.url, provider: 'vercel-blob' });
      return;
    }

    if (process.env.VERCEL) {
      sendJson(res, 503, {
        error: 'Configure BLOB_READ_WRITE_TOKEN nas variáveis da Vercel para enviar mídias online.',
      });
      return;
    }

    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    const targetPath = path.resolve(UPLOADS_DIR, uniqueName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      sendJson(res, 400, { error: 'Caminho de arquivo inválido.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    sendJson(res, 200, { url: `/uploads/${uniqueName}`, provider: 'local-uploads' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro no upload de mídia.';
    sendJson(res, 500, { error: message });
  }
}

export async function handleAnalyzePhotos(req: JsonRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Método não permitido.' });
    return;
  }

  const user = await verifyFirebaseUser(req, res);
  if (!user) return;

  try {
    const { images, launchContext } = await readJsonBody<{
      images?: Array<{ url: string }>;
      launchContext?: Record<string, unknown>;
    }>(req);

    if (!Array.isArray(images) || images.length === 0) {
      sendJson(res, 400, { error: 'Envie ao menos uma imagem para análise.' });
      return;
    }

    const cappedImages = images.slice(0, 10);
    const imageParts: Array<{ inlineData: { mimeType: string; data: string } }> = [];
    const validIndices: number[] = [];

    for (let i = 0; i < cappedImages.length; i++) {
      const part = await resolveImageToInlinePart(cappedImages[i].url);
      if (part) {
        imageParts.push(part);
        validIndices.push(i);
      }
    }

    if (imageParts.length === 0) {
      sendJson(res, 400, {
        error: 'Nenhuma imagem acessível para análise multimodal.',
      });
      return;
    }

    const ai = getGenAIClient();
    const contextText = JSON.stringify(launchContext || {});

    const prompt = `Você é um Diretor de Arte Imobiliária e Especialista em Lançamentos Residenciais no Brasil.
Analise as ${imageParts.length} fotografias anexadas na ordem em que aparecem (índices 0 a ${imageParts.length - 1}).
Contexto real informado pelo corretor (NÃO invente dados técnicos, endereços, metragens ou preços que não estejam aqui ou visíveis): ${contextText}.

Tarefas:
1. Para cada foto (por índice 0..${imageParts.length - 1}), identifique o ambiente/categoria (ex: "Fachada", "Sala de Estar", "Cozinha Integrada", "Varanda", "Dormitório", "Suíte", "Banheiro", "Área de Lazer", "Piscina", "Planta Baixa", "Paisagismo"), crie uma legenda comercial elegante em português e sugira a ordem ideal de apresentação de lançamento (priorityOrder: 1 = capa/impacto, geralmente Fachada ou Living; últimas = Plantas).
2. Gere uma descrição comercial envolvente focada em lançamento imobiliário, qualidade de vida e condições flexíveis (sem inventar números ausentes).
3. Liste até 6 diferenciais visuais e do empreendimento observáveis ou compatíveis com o contexto informado.
4. Sugira condições de pagamento e financiamento orientativas (texto explicativo sem números falsos) e título/descrição SEO (título até 60 caracteres, descrição até 155 caracteres).
5. Crie um roteiro de apresentação por cena (tourScript) com 1 cena por imagem analisada (sceneTitle, narration com 1-2 frases em português acolhedor, focusPoint).`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [...imageParts, { text: prompt }],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            photoAnalyses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  index: { type: Type.INTEGER },
                  roomLabel: { type: Type.STRING },
                  caption: { type: Type.STRING },
                  enhancementTip: { type: Type.STRING },
                  priorityOrder: { type: Type.INTEGER },
                  isFloorPlan: { type: Type.BOOLEAN },
                },
              },
            },
            commercialDescription: { type: Type.STRING },
            commercialCopy: { type: Type.STRING },
            mcmvConditionsText: { type: Type.STRING },
            differentials: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            seoTitle: { type: Type.STRING },
            seoDescription: { type: Type.STRING },
            tourScript: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  imageIndex: { type: Type.INTEGER },
                  sceneTitle: { type: Type.STRING },
                  narration: { type: Type.STRING },
                  cameraMotion: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    sendJson(res, 200, { result: parsed, validIndices });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro na análise com IA.';
    sendJson(res, 500, { error: message });
  }
}

export async function handleGenerateCopy(req: JsonRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Método não permitido.' });
    return;
  }

  const user = await verifyFirebaseUser(req, res);
  if (!user) return;

  try {
    const { launch, mode } = await readJsonBody<{
      launch?: Record<string, unknown>;
      mode?: 'launch_copy' | 'landing_page';
    }>(req);

    if (!launch) {
      sendJson(res, 400, { error: 'Dados do lançamento são obrigatórios.' });
      return;
    }

    const ai = getGenAIClient();
    const prompt =
      mode === 'landing_page'
        ? `Você é especialista em copywriting imobiliário para lançamentos residenciais.
Com base EXCLUSIVA nestes dados reais do lançamento (não invente endereço, preço ou entrega se estiverem vazios): ${JSON.stringify(launch)}
Crie o conteúdo de uma Landing Page comercial de alta conversão em português do Brasil:
- headline: título de alto impacto focado na arquitetura, localização e condições facilitadas (máx. 90 caracteres)
- subheadline: subtítulo claro e acolhedor (máx. 180 caracteres)
- ctaText: texto direto para botão de ação (ex: "Simular Minha Entrada")
- highlights: 4 a 6 tópicos reais do empreendimento
- seoTitle: até 60 caracteres
- seoDescription: até 155 caracteres`
        : `Você é especialista em lançamentos imobiliários e consultoria residencial.
Com base EXCLUSIVA nestes dados reais: ${JSON.stringify(launch)}
Escreva uma apresentação comercial envolvente e confiável em português do Brasil, destacando arquitetura, localização, flexibilidade e diferenciais confirmados (sem inventar dados faltantes).`;

    if (mode === 'landing_page') {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              subheadline: { type: Type.STRING },
              ctaText: { type: Type.STRING },
              highlights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              seoTitle: { type: Type.STRING },
              seoDescription: { type: Type.STRING },
            },
          },
        },
      });
      sendJson(res, 200, { result: JSON.parse((response.text ?? '{}').trim()) });
      return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
    });
    sendJson(res, 200, { text: (response.text ?? '').trim() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao gerar textos com IA.';
    sendJson(res, 500, { error: message });
  }
}
