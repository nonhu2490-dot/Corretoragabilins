export type ThemePresetId =
  | 'moderno_acessivel'
  | 'minimalista_premium'
  | 'remax_prospera'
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

export const DEFAULT_TENANT_ID = 'gabriela-lins-df';

export const DEFAULT_TENANT_FALLBACK: TenantConfig = {
  tenantId: DEFAULT_TENANT_ID,
  ownerUid: '',
  brokerName: 'Gabriela Lins',
  commercialName: 'Gabriela Lins · RE/MAX Prospera',
  instagramHandle: '@gabilins.corretora',
  instagramUrl: 'https://www.instagram.com/gabilins.corretora/',
  creci: '33381/DF',
  bio: 'Corretora de imóveis em Samambaia Sul e Brasília/DF (CRECI 33381/DF · RE/MAX Prospera). Parceria na venda, captação de imóveis, atendimento humanizado e acompanhamento completo até as chaves.',
  story:
    'Corretora de imóveis, mãe, esposa e filha. Integrante da equipe RE/MAX Prospera em Brasília/DF (CRECI 33381/DF), reconhecida pelo trabalho de excelência no Distrito Federal. Atua com parceria estratégica na venda — unindo mais profissionais trabalhando por você — em Samambaia Sul e em todo o DF.',
  whatsapp: '61982029229',
  phone: '(61) 98202-9229',
  email: '',
  city: 'Brasília, DF',
  regions: 'Samambaia Sul, Águas Claras, Taguatinga e todo o Distrito Federal · RE/MAX Prospera',
  domain: 'gabrielalins.remax.com.br',
  logoUrl: 'brand-monogram',
  brokerPhotoUrl: '/corretora-gabi-lins.jpg',
  heroTitle: 'Seu imóvel em Samambaia Sul e Brasília com a força RE/MAX Prospera.',
  heroSubtitle:
    'Atendimento direto com Gabriela Lins (@gabilins.corretora) · CRECI 33381/DF. Parceria na venda, novos lançamentos, compra e assessoria completa no Distrito Federal.',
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
