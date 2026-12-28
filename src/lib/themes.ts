import type { TenantConfig, ThemePresetId } from '../types/domain';

export interface ThemePresetDefinition {
  id: ThemePresetId;
  name: string;
  description: string;
  isDark: boolean;
  bgCanvas: string;
  bgSurface: string;
  bgSubtle: string;
  textPrimary: string;
  textSecondary: string;
  borderHairline: string;
  accentPrimary: string;
  accentSecondary: string;
  accentContrast: string;
  fontDisplay: string;
  fontBody: string;
  radiusCard: string;
  radiusBtn: string;
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePresetDefinition> = {
  moderno_acessivel: {
    id: 'moderno_acessivel',
    name: 'Moderno Acessível',
    description: 'Alabastro limpo com verde arquitetura e calor acolhedor.',
    isDark: false,
    bgCanvas: '#FAFAF9',
    bgSurface: '#FFFFFF',
    bgSubtle: '#F3F3F0',
    textPrimary: '#18181B',
    textSecondary: '#52525B',
    borderHairline: 'rgba(24, 24, 27, 0.09)',
    accentPrimary: '#14532D',
    accentSecondary: '#B45309',
    accentContrast: '#FFFFFF',
    fontDisplay: '"Plus Jakarta Sans", sans-serif',
    fontBody: '"DM Sans", sans-serif',
    radiusCard: '0.75rem',
    radiusBtn: '0.5rem',
  },
  minimalista_premium: {
    id: 'minimalista_premium',
    name: 'Minimalista Premium',
    description: 'Alabastro editorial, obsidiana quente, tipografia serifada e bronze champagne.',
    isDark: false,
    bgCanvas: '#FAF9F6',
    bgSurface: '#FFFFFF',
    bgSubtle: '#F1EDE5',
    textPrimary: '#1C1917',
    textSecondary: '#57534E',
    borderHairline: 'rgba(28, 25, 23, 0.1)',
    accentPrimary: '#1C1917',
    accentSecondary: '#9A7542',
    accentContrast: '#FAF9F6',
    fontDisplay: '"Cormorant Garamond", serif',
    fontBody: '"DM Sans", sans-serif',
    radiusCard: '1.125rem',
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
    textPrimary: '#F8FAFC',
    textSecondary: '#94A3B8',
    borderHairline: 'rgba(248, 250, 252, 0.1)',
    accentPrimary: '#D4A373',
    accentSecondary: '#E9C46A',
    accentContrast: '#0B0F14',
    fontDisplay: '"Plus Jakarta Sans", sans-serif',
    fontBody: '"DM Sans", sans-serif',
    radiusCard: '0.75rem',
    radiusBtn: '0.5rem',
  },
  confianca_realizacao: {
    id: 'confianca_realizacao',
    name: 'Confiança e Realização',
    description: 'Pérola suave com azul institucional e clareza habitacional.',
    isDark: false,
    bgCanvas: '#F8FAFC',
    bgSurface: '#FFFFFF',
    bgSubtle: '#EFF3F8',
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    borderHairline: 'rgba(15, 23, 42, 0.09)',
    accentPrimary: '#1E40AF',
    accentSecondary: '#0F766E',
    accentContrast: '#FFFFFF',
    fontDisplay: '"Plus Jakarta Sans", sans-serif',
    fontBody: '"Plus Jakarta Sans", sans-serif',
    radiusCard: '0.75rem',
    radiusBtn: '0.5rem',
  },
  editorial_imobiliario: {
    id: 'editorial_imobiliario',
    name: 'Editorial Imobiliário',
    description: 'Pedra natural e verde pinho com estética de revista de arquitetura.',
    isDark: false,
    bgCanvas: '#F5F4F0',
    bgSurface: '#FFFFFF',
    bgSubtle: '#EAE8E1',
    textPrimary: '#1E1B18',
    textSecondary: '#57534E',
    borderHairline: 'rgba(30, 27, 24, 0.1)',
    accentPrimary: '#1B4332',
    accentSecondary: '#9A3412',
    accentContrast: '#FFFFFF',
    fontDisplay: '"Cormorant Garamond", serif',
    fontBody: '"DM Sans", sans-serif',
    radiusCard: '0.5rem',
    radiusBtn: '0.375rem',
  },
};

export function applyTenantTheme(config: TenantConfig): void {
  const preset = THEME_PRESETS[config.themePreset] || THEME_PRESETS.moderno_acessivel;
  const root = document.documentElement;

  if (preset.isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  root.style.setProperty('--bg-canvas', config.backgroundColor || preset.bgCanvas);
  root.style.setProperty('--bg-surface', preset.bgSurface);
  root.style.setProperty('--bg-subtle', preset.bgSubtle);
  root.style.setProperty('--text-primary', preset.textPrimary);
  root.style.setProperty('--text-secondary', preset.textSecondary);
  root.style.setProperty('--border-hairline', preset.borderHairline);
  root.style.setProperty('--accent-primary', config.accentColor || preset.accentPrimary);
  root.style.setProperty('--accent-secondary', config.primaryColor || preset.accentSecondary);
  root.style.setProperty('--accent-contrast', preset.accentContrast);
  root.style.setProperty('--font-display', config.fontDisplay || preset.fontDisplay);
  root.style.setProperty('--font-body', config.fontBody || preset.fontBody);
  root.style.setProperty('--radius-card', preset.radiusCard);
  root.style.setProperty('--radius-btn', preset.radiusBtn);
}
