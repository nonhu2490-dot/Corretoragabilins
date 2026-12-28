import { auth } from './firebase';
import type { TourScene } from '../types/domain';

async function getAuthHeaders(): Promise<HeadersInit> {
  const token = await auth.currentUser?.getIdToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function uploadMediaFile(file: File): Promise<{ url: string; provider: string }> {
  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo selecionado.'));
    reader.readAsDataURL(file);
  });

  const headers = await getAuthHeaders();
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type,
      base64Data,
    }),
  });

  const data = (await res.json()) as { url?: string; provider?: string; error?: string };
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Erro ao enviar arquivo de mídia.');
  }
  return { url: data.url, provider: data.provider || 'local-uploads' };
}

export interface PhotoAnalysisResponse {
  result: {
    photoAnalyses?: Array<{
      index: number;
      roomLabel: string;
      caption: string;
      enhancementTip: string;
      priorityOrder: number;
      isFloorPlan: boolean;
    }>;
    commercialDescription?: string;
    commercialCopy?: string;
    mcmvConditionsText?: string;
    differentials?: string[];
    seoTitle?: string;
    seoDescription?: string;
    tourScript?: TourScene[];
  };
  validIndices: number[];
}

export async function analyzeLaunchPhotosWithAI(
  images: Array<{ url: string }>,
  launchContext: Record<string, unknown>,
): Promise<PhotoAnalysisResponse> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/ai/analyze-photos', {
    method: 'POST',
    headers,
    body: JSON.stringify({ images, launchContext }),
  });
  const data = (await res.json()) as PhotoAnalysisResponse & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Erro na análise inteligente de imagens.');
  }
  return data;
}

export async function generateLandingCopyWithAI(launch: Record<string, unknown>): Promise<{
  headline: string;
  subheadline: string;
  ctaText: string;
  highlights: string[];
  seoTitle: string;
  seoDescription: string;
}> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/ai/generate-copy', {
    method: 'POST',
    headers,
    body: JSON.stringify({ launch, mode: 'landing_page' }),
  });
  const data = (await res.json()) as {
    result?: {
      headline: string;
      subheadline: string;
      ctaText: string;
      highlights: string[];
      seoTitle: string;
      seoDescription: string;
    };
    error?: string;
  };
  if (!res.ok || !data.result) {
    throw new Error(data.error || 'Erro ao gerar Landing Page com IA.');
  }
  return data.result;
}
