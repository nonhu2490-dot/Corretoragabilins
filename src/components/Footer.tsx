import React from 'react';
import { Instagram, ArrowUpRight } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigate: (path: string) => void;
  onReplayIntro?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onReplayIntro }) => {
  const { tenantConfig } = useAppContext();

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] w-full max-w-full overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-3 min-w-0">
          <BrandLogo
            customLogoUrl={tenantConfig.logoUrl}
            commercialName={tenantConfig.commercialName}
            showSubtitle={true}
            subtitle="RE/MAX Prospera · Brasília/DF · CRECI 33381/DF"
            size="lg"
          />
          <p className="text-sm leading-relaxed max-w-md pt-1">
            {tenantConfig.bio}
          </p>
          <div className="text-xs space-y-1 pt-1">
            {tenantConfig.creci ? (
              <div>CRECI: {tenantConfig.creci}</div>
            ) : (
              <div>CRECI configurável pelo painel administrativo</div>
            )}
            {tenantConfig.city && (
              <div>
                Atuação: {tenantConfig.city}
                {tenantConfig.regions ? ` · ${tenantConfig.regions}` : ''}
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-3 space-y-2.5 text-sm min-w-0">
          <div className="font-medium text-[var(--text-primary)]">Navegação</div>
          <div className="flex flex-col items-start gap-1.5">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/lancamentos')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Catálogo de Imóveis
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/sobre')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Sobre {tenantConfig.brokerName}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Painel Administrativo
            </button>
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Rever Apresentação
              </button>
            )}
          </div>
        </div>

        <div className="md:col-span-4 space-y-2.5 text-sm min-w-0">
          <div className="font-medium text-[var(--text-primary)]">Canais Oficiais</div>
          <div className="space-y-1.5">
            {tenantConfig.instagramUrl && (
              <a
                href={tenantConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[var(--text-primary)] hover:opacity-75 transition-opacity"
              >
                <Instagram className="w-4 h-4" />
                <span>{tenantConfig.instagramHandle || '@gabilins.corretora'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            {tenantConfig.domain && (
              <div>
                <a
                  href={
                    tenantConfig.domain.startsWith('http')
                      ? tenantConfig.domain
                      : `https://${tenantConfig.domain}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--text-primary)] hover:opacity-75 transition-opacity break-all max-w-full"
                >
                  <span>{tenantConfig.domain.replace(/^https?:\/\//, '')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            )}
            {tenantConfig.email && <div className="break-all">E-mail: {tenantConfig.email}</div>}
            {tenantConfig.phone && <div>WhatsApp: {tenantConfig.phone}</div>}
          </div>
          {tenantConfig.lgpdNotice && (
            <p className="text-xs leading-relaxed pt-2 opacity-80">
              {tenantConfig.lgpdNotice}
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-[var(--border-hairline)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 sm:pb-16 lg:pb-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-center sm:text-left">
          <span>
            © {new Date().getFullYear()} {tenantConfig.commercialName}. Todos os direitos reservados.
          </span>
          <span>Conformidade LGPD · Dados públicos gerenciados pelo titular</span>
        </div>
      </div>
    </footer>
  );
};
