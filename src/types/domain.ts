export type ThemePresetId =
  | 'moderno_acessivel'
  | 'minimalista_premium'
  | 'lancamento_contemporaneo'
  | 'confianca_realizacao'
  | 'editorial_imobiliario';

export type LaunchStatus = 'lancamento' | 'em_obras' | 'entrega_prevista' | 'pronto';
export type LaunchCategory = 'apartamento' | 'casa' | 'condominio' | 'comercial';
export type InterestType = 'simulacao_mcmv' | 'agendar_visita' | 'informacoes' | 'oferta_lp';
export type LeadStatus = 'novo' | 'em_atendimento' | 'simulado' | 'visitou' | 'fechado';

export interface MediaItem {
  url: string;
  roomLabel?: string;
  caption?: string;
  enhancementTip?: string;
  isFloorPlan?: boolean;
  priorityOrder?: number;
}

export interface TourScene {
  imageIndex: number;
  sceneTitle: string;
  narration: string;
  cameraMotion?: string;
}

export interface TenantConfig {
  tenantId: string;
  ownerUid: string;
  ownerEmail?: string;
  brokerName: string;
  commercialName: string;
  instagramHandle?: string;
  instagramUrl?: string;
  creci?: string;
  bio?: string;
  story?: string;
  whatsapp?: string;
  phone?: string;
  email?: string;
  city?: string;
  regions?: string;
  domain?: string;
  logoUrl?: string;
  brokerPhotoUrl?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroImageUrl?: string;
  themePreset: ThemePresetId;
  accentColor?: string;
  primaryColor?: string;
  backgroundColor?: string;
  fontDisplay?: string;
  fontBody?: string;
  lgpdNotice?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Launch {
  id: string;
  tenantId: string;
  ownerUid: string;
  slug: string;
  code?: string;
  title: string;
  developer?: string;
  status: LaunchStatus;
  category: LaunchCategory;
  priceMin?: number;
  priceMax?: number;
  priceLabel?: string;
  mcmvEligible?: boolean;
  fgtsAccepted?: boolean;
  entryFacilitated?: boolean;
  deliveryForecast?: string;
  city?: string;
  neighborhood?: string;
  address?: string;
  showMap?: boolean;
  areaMin?: number;
  areaMax?: number;
  bedrooms?: number;
  suites?: number;
  bathrooms?: number;
  parkingSpots?: number;
  description?: string;
  commercialCopy?: string;
  mcmvConditions?: string;
  differentials?: string[];
  mediaGallery?: MediaItem[];
  floorPlans?: MediaItem[];
  videoUrl?: string;
  tourScript?: TourScene[];
  seoTitle?: string;
  seoDescription?: string;
  published: boolean;
  featured?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LandingPage {
  id: string;
  tenantId: string;
  ownerUid: string;
  launchId: string;
  slug: string;
  title: string;
  headline: string;
  subheadline?: string;
  ctaText?: string;
  highlights?: string[];
  seoTitle?: string;
  seoDescription?: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Lead {
  id: string;
  tenantId: string;
  tenantOwnerUid: string;
  launchId?: string;
  launchTitle?: string;
  landingPageId?: string;
  name: string;
  phone: string;
  email?: string;
  monthlyIncome?: number;
  fgtsAmount?: number;
  interestType: InterestType;
  message?: string;
  lgpdConsent: boolean;
  status: LeadStatus;
  sourcePath?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Testimonial {
  id: string;
  tenantId: string;
  ownerUid: string;
  clientName: string;
  context?: string;
  quote: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AnalyticsEvent {
  id: string;
  tenantId: string;
  tenantOwnerUid: string;
  eventType: 'launch_view' | 'landing_view' | 'whatsapp_click' | 'virtual_tour_open';
  targetId: string;
  createdAt?: unknown;
}

export const DEFAULT_TENANT_ID = 'gabi-lins';

export const DEFAULT_TENANT_FALLBACK: TenantConfig = {
  tenantId: DEFAULT_TENANT_ID,
  ownerUid: '',
  brokerName: 'Gabi Lins',
  commercialName: 'Gabi Lins · Consultoria Imobiliária',
  instagramHandle: '@gabilins.corretora',
  instagramUrl: 'https://www.instagram.com/gabilins.corretora/',
  creci: '172083-F',
  bio: 'Consultoria imobiliária estratégica em São Paulo e no ABC Paulista desde 2015. Busca personalizada, lançamentos selecionados, assessoria para venda e análise técnica para investimentos.',
  story:
    'Atuando no mercado imobiliário desde 2015 em São Paulo e no ABC Paulista (CRECI 172083-F), Gabi Lins conduz cada operação com diagnóstico financeiro, mapeamento de oportunidades inclusive fora dos portais abertos, avaliação realista de mercado e acompanhamento completo até a assinatura do contrato.',
  whatsapp: '11989558276',
  phone: '(11) 98955-8276',
  email: 'glinsconsultoriaimobiliaria@gmail.com',
  city: 'São Paulo, SP',
  regions: 'Pinheiros, Jardins, Morumbi e ABC Paulista (Santo André, São Bernardo e São Caetano)',
  domain: '',
  logoUrl: 'brand-monogram',
  brokerPhotoUrl: '/corretora-gabi-lins.jpg',
  heroTitle: 'Consultoria imobiliária estratégica em São Paulo e no ABC.',
  heroSubtitle:
    'Atendimento direto com Gabi Lins (@gabilins.corretora) · CRECI 172083-F. Busca personalizada, lançamentos, venda assistida e investimentos com análise técnica de mercado.',
  heroImageUrl: '/src/assets/images/hero_gabilins_sp_1798486332465.jpg',
  themePreset: 'minimalista_premium',
  accentColor: '#1C1917',
  primaryColor: '#9A7542',
  backgroundColor: '#FAF9F6',
  fontDisplay: '"Cormorant Garamond", serif',
  fontBody: '"DM Sans", sans-serif',
  lgpdNotice:
    'Seus dados são utilizados exclusivamente para simulação, busca personalizada e atendimento imobiliário pela corretora responsável, conforme a Lei Geral de Proteção de Dados (LGPD).',
};

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || 'lancamento';
}

export function formatCurrencyBRL(value?: number): string {
  if (typeof value !== 'number' || Number.isNaN(value) || value <= 0) {
    return 'Sob consulta';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export const LAUNCH_STATUS_LABELS: Record<LaunchStatus, string> = {
  lancamento: 'Lançamento',
  em_obras: 'Em Obras',
  entrega_prevista: 'Entrega Prevista',
  pronto: 'Pronto para Morar',
};

export const LAUNCH_CATEGORY_LABELS: Record<LaunchCategory, string> = {
  apartamento: 'Apartamento',
  casa: 'Casa',
  condominio: 'Condomínio Clube',
  comercial: 'Comercial',
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  novo: 'Novo',
  em_atendimento: 'Em Atendimento',
  simulado: 'Simulação Enviada',
  visitou: 'Visita Realizada',
  fechado: 'Concluído',
};
