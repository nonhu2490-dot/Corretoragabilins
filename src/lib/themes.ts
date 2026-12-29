import type { TenantConfig, ThemePresetId } from '../types/domain';

export interface ThemePresetDefinition {
  id: ThemePresetId;
  name: string;
  badge?: string;
  description: string;
  isDark: boolean;
  bgCanvas: string;
  bgSurface: string;
  bgSubtle: string;
  bgObsidian: string;
  bgObsidianSurface: string;
  heroScrimBase: string;
  textPrimary: string;
  textSecondary: string;
  borderHairline: string;
  accentPrimary: string;
  accentSecondary: string;
  accentSoft: string;
  accentContrast: string;
  btnHoverFrom: string;
  btnHoverTo: string;
  btnPrimaryShadow: string;
  btnAccentBgFrom: string;
  btnAccentBgTo: string;
  btnAccentText: string;
  btnAccentHoverFrom: string;
  btnAccentHoverTo: string;
  btnAccentHoverText: string;
  btnAccentShadow: string;
  obsidianGlow: string;
  obsidianGlowSecondary: string;
  spotlightColor: string;
  spotlightRim: string;
  logoAccentStart: string;
  logoAccentMid: string;
  logoAccentEnd: string;
  regionPillTo: string;
  swatches: string[];
  previewImage?: string;
  fontDisplay: string;
  fontBody: string;
  radiusCard: string;
  radiusBtn: string;
}

export const SELECTABLE_THEME_IDS: ThemePresetId[] = [
  'minimalista_premium',
  'remax_prospera',
];

export const THEME_PRESETS: Record<ThemePresetId, ThemePresetDefinition> = {
  minimalista_premium: {
    id: 'minimalista_premium',
    name: 'Tema Atual · Editorial',
    badge: 'Editorial',
    description:
      'Alabastro quente, obsidiana profunda, tipografia serifada e detalhes em bronze champagne.',
    isDark: false,
    bgCanvas: '#FAF9F6',
    bgSurface: '#FFFFFF',
    bgSubtle: '#F1EDE5',
    bgObsidian: '#13110F',
    bgObsidianSurface: '#1B1815',
    heroScrimBase: '#110F0E',
    textPrimary: '#1C1917',
    textSecondary: '#57534E',
    borderHairline: 'rgba(28, 25, 23, 0.1)',
    accentPrimary: '#1C1917',
    accentSecondary: '#9A7542',
    accentSoft: '#E0C694',
    accentContrast: '#FAF9F6',
    btnHoverFrom: '#8B6636',
    btnHoverTo: '#B38D53',
    btnPrimaryShadow: 'rgba(154, 117, 66, 0.48)',
    btnAccentBgFrom: '#FBFAF7',
    btnAccentBgTo: '#F0E6D2',
    btnAccentText: '#1C1917',
    btnAccentHoverFrom: '#E0C694',
    btnAccentHoverTo: '#B58D52',
    btnAccentHoverText: '#14110E',
    btnAccentShadow: 'rgba(224, 198, 148, 0.42)',
    obsidianGlow: 'rgba(154, 117, 66, 0.18)',
    obsidianGlowSecondary: 'rgba(224, 198, 148, 0.08)',
    spotlightColor: 'rgba(154, 117, 66, 0.14)',
    spotlightRim: 'rgba(215, 186, 131, 0.35)',
    logoAccentStart: '#D7BA83',
    logoAccentMid: '#9A7542',
    logoAccentEnd: '#7A5A2F',
    regionPillTo: '#E7D3AD',
    swatches: ['#FAF9F6', '#F1EDE5', '#9A7542', '#1C1917'],
    fontDisplay: '"Cormorant Garamond", serif',
    fontBody: '"DM Sans", sans-serif',
    radiusCard: '1.125rem',
    radiusBtn: '9999px',
  },
  remax_prospera: {
    id: 'remax_prospera',
    name: 'Tema RE/MAX Prospera',
    badge: 'Identidade Oficial',
    description:
      'Paleta oficial extraída da marca RE/MAX Prospera: azul-marinho profundo, vermelho vibrante, azul elétrico e fundo marfim suave.',
    isDark: false,
    bgCanvas: '#F8F7F4',
    bgSurface: '#FFFFFF',
    bgSubtle: '#ECF1F8',
    bgObsidian: '#031B44',
    bgObsidianSurface: '#07275E',
    heroScrimBase: '#021536',
    textPrimary: '#031B44',
    textSecondary: '#3B4D6B',
    borderHairline: 'rgba(3, 27, 68, 0.12)',
    accentPrimary: '#031B44',
    accentSecondary: '#DC1C2E',
    accentSoft: '#8CC0FF',
    accentContrast: '#FFFFFF',
    btnHoverFrom: '#7A0000',
    btnHoverTo: '#E11B22',
    btnPrimaryShadow: 'rgba(220, 28, 46, 0.44)',
    btnAccentBgFrom: '#FFFFFF',
    btnAccentBgTo: '#EBF2FC',
    btnAccentText: '#031B44',
    btnAccentHoverFrom: '#0044FF',
    btnAccentHoverTo: '#031B44',
    btnAccentHoverText: '#FFFFFF',
    btnAccentShadow: 'rgba(0, 68, 255, 0.42)',
    obsidianGlow: 'rgba(0, 68, 255, 0.28)',
    obsidianGlowSecondary: 'rgba(220, 28, 46, 0.18)',
    spotlightColor: 'rgba(0, 68, 255, 0.11)',
    spotlightRim: 'rgba(220, 28, 46, 0.35)',
    logoAccentStart: '#E11B22',
    logoAccentMid: '#0044FF',
    logoAccentEnd: '#031B44',
    regionPillTo: '#CFE2FF',
    swatches: ['#F8F7F4', '#E11B22', '#0044FF', '#031B44'],
    previewImage: '/assets/aistudio/image_597281c4.png',
    fontDisplay: '"Cormorant Garamond", serif',
    fontBody: '"DM Sans", sans-serif',
    radiusCard: '1.125rem',
    radiusBtn: '9999px',
  },
  moderno_acessivel: {
    id: 'moderno_acessivel',
    name: 'Moderno Acessível',
    description: 'Alabastro limpo com verde arquitetura e calor acolhedor.',
    isDark: false,
    bgCanvas: '#FAFAF9',
    bgSurface: '#FFFFFF',
    bgSubtle: '#F3F3F0',
    bgObsidian: '#131A16',
    bgObsidianSurface: '#1B2520',
    heroScrimBase: '#0F1512',
    textPrimary: '#18181B',
    textSecondary: '#52525B',
    borderHairline: 'rgba(24, 24, 27, 0.09)',
    accentPrimary: '#14532D',
    accentSecondary: '#B45309',
    accentSoft: '#FCD34D',
    accentContrast: '#FFFFFF',
    btnHoverFrom: '#0F3F22',
    btnHoverTo: '#166534',
    btnPrimaryShadow: 'rgba(20, 83, 45, 0.42)',
    btnAccentBgFrom: '#FFFFFF',
    btnAccentBgTo: '#F3F3F0',
    btnAccentText: '#14532D',
    btnAccentHoverFrom: '#14532D',
    btnAccentHoverTo: '#0F3F22',
    btnAccentHoverText: '#FFFFFF',
    btnAccentShadow: 'rgba(20, 83, 45, 0.36)',
    obsidianGlow: 'rgba(180, 83, 9, 0.16)',
    obsidianGlowSecondary: 'rgba(20, 83, 45, 0.18)',
    spotlightColor: 'rgba(20, 83, 45, 0.11)',
    spotlightRim: 'rgba(180, 83, 9, 0.32)',
    logoAccentStart: '#14532D',
    logoAccentMid: '#B45309',
    logoAccentEnd: '#78350F',
    regionPillTo: '#D1FAE5',
    swatches: ['#FAFAF9', '#F3F3F0', '#B45309', '#14532D'],
    fontDisplay: '"Plus Jakarta Sans", sans-serif',
    fontBody: '"DM Sans", sans-serif',
    radiusCard: '0.75rem',
    radiusBtn: '9999px',
  },
  lancamento_contemporaneo: {
    id: 'lancamento_contemporaneo',
    name: 'Lançamento Contemporâneo',
    description: 'Grafite arquitetônico noturno com detalhes em areia dourada.',
    isDark: true,
    bgCanvas: '#0B0F14',
    bgSurface: '#131A22',
    bgSubtle: '#1B2430',
    bgObsidian: '#070A0E',
    bgObsidianSurface: '#111821',
    heroScrimBase: '#070A0E',
    textPrimary: '#F8FAFC',
    textSecondary: '#94A3B8',
    borderHairline: 'rgba(248, 250, 252, 0.1)',
    accentPrimary: '#D4A373',
    accentSecondary: '#E9C46A',
    accentSoft: '#E9C46A',
    accentContrast: '#0B0F14',
    btnHoverFrom: '#B07D4F',
    btnHoverTo: '#E9C46A',
    btnPrimaryShadow: 'rgba(212, 163, 115, 0.42)',
    btnAccentBgFrom: '#F8FAFC',
    btnAccentBgTo: '#E9C46A',
    btnAccentText: '#0B0F14',
    btnAccentHoverFrom: '#D4A373',
    btnAccentHoverTo: '#E9C46A',
    btnAccentHoverText: '#0B0F14',
    btnAccentShadow: 'rgba(233, 196, 106, 0.42)',
    obsidianGlow: 'rgba(212, 163, 115, 0.18)',
    obsidianGlowSecondary: 'rgba(233, 196, 106, 0.1)',
    spotlightColor: 'rgba(212, 163, 115, 0.14)',
    spotlightRim: 'rgba(233, 196, 106, 0.35)',
    logoAccentStart: '#F3D8A8',
    logoAccentMid: '#D4A373',
    logoAccentEnd: '#B07D4F',
    regionPillTo: '#E9C46A',
    swatches: ['#0B0F14', '#1B2430', '#E9C46A', '#D4A373'],
    fontDisplay: '"Plus Jakarta Sans", sans-serif',
    fontBody: '"DM Sans", sans-serif',
    radiusCard: '0.75rem',
    radiusBtn: '9999px',
  },
  confianca_realizacao: {
    id: 'confianca_realizacao',
    name: 'Confiança e Realização',
    description: 'Pérola suave com azul institucional e clareza habitacional.',
    isDark: false,
    bgCanvas: '#F8FAFC',
    bgSurface: '#FFFFFF',
    bgSubtle: '#EFF3F8',
    bgObsidian: '#0F172A',
    bgObsidianSurface: '#1E293B',
    heroScrimBase: '#0F172A',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    borderHairline: 'rgba(15, 23, 42, 0.09)',
    accentPrimary: '#1E40AF',
    accentSecondary: '#0F766E',
    accentSoft: '#93C5FD',
    accentContrast: '#FFFFFF',
    btnHoverFrom: '#0F766E',
    btnHoverTo: '#14B8A6',
    btnPrimaryShadow: 'rgba(15, 118, 110, 0.42)',
    btnAccentBgFrom: '#FFFFFF',
    btnAccentBgTo: '#EFF3F8',
    btnAccentText: '#0F172A',
    btnAccentHoverFrom: '#1E40AF',
    btnAccentHoverTo: '#0F766E',
    btnAccentHoverText: '#FFFFFF',
    btnAccentShadow: 'rgba(30, 64, 175, 0.36)',
    obsidianGlow: 'rgba(30, 64, 175, 0.22)',
    obsidianGlowSecondary: 'rgba(15, 118, 110, 0.14)',
    spotlightColor: 'rgba(30, 64, 175, 0.12)',
    spotlightRim: 'rgba(15, 118, 110, 0.35)',
    logoAccentStart: '#3B82F6',
    logoAccentMid: '#1E40AF',
    logoAccentEnd: '#0F766E',
    regionPillTo: '#BFDBFE',
    swatches: ['#F8FAFC', '#EFF3F8', '#0F766E', '#1E40AF'],
    fontDisplay: '"Plus Jakarta Sans", sans-serif',
    fontBody: '"Plus Jakarta Sans", sans-serif',
    radiusCard: '0.75rem',
    radiusBtn: '9999px',
  },
  editorial_imobiliario: {
    id: 'editorial_imobiliario',
    name: 'Editorial Imobiliário',
    description: 'Pedra natural e verde pinho com estética de revista de arquitetura.',
    isDark: false,
    bgCanvas: '#F5F4F0',
    bgSurface: '#FFFFFF',
    bgSubtle: '#EAE8E1',
    bgObsidian: '#1B231E',
    bgObsidianSurface: '#243029',
    heroScrimBase: '#141B17',
    textPrimary: '#1E1B18',
    textSecondary: '#57534E',
    borderHairline: 'rgba(30, 27, 24, 0.1)',
    accentPrimary: '#1B4332',
    accentSecondary: '#9A3412',
    accentSoft: '#E2B49A',
    accentContrast: '#FFFFFF',
    btnHoverFrom: '#7C2D12',
    btnHoverTo: '#9A3412',
    btnPrimaryShadow: 'rgba(154, 52, 18, 0.4)',
    btnAccentBgFrom: '#FFFFFF',
    btnAccentBgTo: '#EAE8E1',
    btnAccentText: '#1B4332',
    btnAccentHoverFrom: '#1B4332',
    btnAccentHoverTo: '#9A3412',
    btnAccentHoverText: '#FFFFFF',
    btnAccentShadow: 'rgba(27, 67, 50, 0.36)',
    obsidianGlow: 'rgba(154, 52, 18, 0.18)',
    obsidianGlowSecondary: 'rgba(27, 67, 50, 0.2)',
    spotlightColor: 'rgba(27, 67, 50, 0.12)',
    spotlightRim: 'rgba(154, 52, 18, 0.32)',
    logoAccentStart: '#C2410C',
    logoAccentMid: '#9A3412',
    logoAccentEnd: '#1B4332',
    regionPillTo: '#FED7AA',
    swatches: ['#F5F4F0', '#EAE8E1', '#9A3412', '#1B4332'],
    fontDisplay: '"Cormorant Garamond", serif',
    fontBody: '"DM Sans", sans-serif',
    radiusCard: '0.5rem',
    radiusBtn: '9999px',
  },
};

const THEME_HINT_KEY = 'gl_theme_preset';

export function persistThemeHint(presetId: ThemePresetId): void {
  try {
    if (presetId in THEME_PRESETS) {
      window.localStorage.setItem(THEME_HINT_KEY, presetId);
    }
  } catch {
    // Ignore storage errors in private browsing
  }
}

export function applyInitialThemeHint(): void {
  try {
    const saved = window.localStorage.getItem(THEME_HINT_KEY) as ThemePresetId | null;
    if (saved && saved in THEME_PRESETS) {
      applyTenantTheme({
        themePreset: saved,
      } as TenantConfig);
    }
  } catch {
    // Ignore storage errors
  }
}

export function applyTenantTheme(config: TenantConfig): void {
  const preset = THEME_PRESETS[config.themePreset] || THEME_PRESETS.minimalista_premium;
  const root = document.documentElement;

  root.dataset.theme = preset.id;

  if (preset.isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  root.style.setProperty('--bg-canvas', config.backgroundColor || preset.bgCanvas);
  root.style.setProperty('--bg-surface', preset.bgSurface);
  root.style.setProperty('--bg-subtle', preset.bgSubtle);
  root.style.setProperty('--bg-obsidian', preset.bgObsidian);
  root.style.setProperty('--bg-obsidian-surface', preset.bgObsidianSurface);
  root.style.setProperty('--hero-scrim-base', preset.heroScrimBase);
  root.style.setProperty('--text-primary', preset.textPrimary);
  root.style.setProperty('--text-secondary', preset.textSecondary);
  root.style.setProperty('--border-hairline', preset.borderHairline);
  root.style.setProperty('--accent-primary', config.accentColor || preset.accentPrimary);
  root.style.setProperty('--accent-secondary', config.primaryColor || preset.accentSecondary);
  root.style.setProperty('--accent-gold-soft', preset.accentSoft);
  root.style.setProperty('--accent-contrast', preset.accentContrast);
  root.style.setProperty('--btn-hover-from', preset.btnHoverFrom);
  root.style.setProperty('--btn-hover-to', preset.btnHoverTo);
  root.style.setProperty('--btn-primary-shadow', preset.btnPrimaryShadow);
  root.style.setProperty('--btn-accent-bg-from', preset.btnAccentBgFrom);
  root.style.setProperty('--btn-accent-bg-to', preset.btnAccentBgTo);
  root.style.setProperty('--btn-accent-text', preset.btnAccentText);
  root.style.setProperty('--btn-accent-hover-from', preset.btnAccentHoverFrom);
  root.style.setProperty('--btn-accent-hover-to', preset.btnAccentHoverTo);
  root.style.setProperty('--btn-accent-hover-text', preset.btnAccentHoverText);
  root.style.setProperty('--btn-accent-shadow', preset.btnAccentShadow);
  root.style.setProperty('--obsidian-glow', preset.obsidianGlow);
  root.style.setProperty('--obsidian-glow-secondary', preset.obsidianGlowSecondary);
  root.style.setProperty('--spotlight-color', preset.spotlightColor);
  root.style.setProperty('--spotlight-rim', preset.spotlightRim);
  root.style.setProperty('--logo-accent-start', preset.logoAccentStart);
  root.style.setProperty('--logo-accent-mid', preset.logoAccentMid);
  root.style.setProperty('--logo-accent-end', preset.logoAccentEnd);
  root.style.setProperty('--region-pill-to', preset.regionPillTo);
  root.style.setProperty('--font-display', config.fontDisplay || preset.fontDisplay);
  root.style.setProperty('--font-body', config.fontBody || preset.fontBody);
  root.style.setProperty('--radius-card', preset.radiusCard);
  root.style.setProperty('--radius-btn', preset.radiusBtn);
}
