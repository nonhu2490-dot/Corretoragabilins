import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { trackAnalyticsEvent } from '../lib/firestoreService';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate }) => {
  const { tenantConfig, tenantId } = useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cleanWhatsapp = (tenantConfig.whatsapp || '').replace(/\D/g, '');
  const hasWhatsapp = cleanWhatsapp.length >= 10;

  const handlePrimaryAction = () => {
    if (hasWhatsapp) {
      trackAnalyticsEvent(
        tenantId,
        tenantConfig.ownerUid,
        'whatsapp_click',
        'navbar_cta',
      );
      const msg = encodeURIComponent(
        `Olá! Vim pelo site ${tenantConfig.commercialName} e gostaria de informações sobre imóveis e investimentos.`,
      );
      window.open(`https://wa.me/55${cleanWhatsapp}?text=${msg}`, '_blank', 'noopener,noreferrer');
    } else {
      onNavigate('/#atendimento');
    }
  };

  const navItems = [
    { label: 'Início', path: '/' },
    { label: 'Imóveis', path: '/lancamentos' },
    { label: 'Simulador', path: '/#simulador' },
    { label: 'Sobre', path: '/sobre' },
    { label: 'Painel', path: '/admin' },
  ];

  const handleNav = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'liquid-glass-header border-b border-[var(--border-hairline)] shadow-[0_8px_30px_-24px_rgba(28,25,23,0.4)]'
          : 'bg-[var(--bg-canvas)]/92 backdrop-blur-sm border-b border-[var(--border-hairline)]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Clean single-line Brand Wordmark + Transparent GL Monogram */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          aria-label={tenantConfig.commercialName || 'Gabriela Lins · RE/MAX Prospera'}
          className="flex items-center min-w-0 shrink bg-transparent hover:opacity-85 transition-opacity cursor-pointer"
        >
          <BrandLogo
            customLogoUrl={tenantConfig.logoUrl}
            commercialName={tenantConfig.commercialName}
            showSubtitle={false}
            size="md"
          />
        </button>

        {/* Zone 2: Clean single-line text links with kinetic underline */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--text-secondary)]">
          {navItems.map((item) => {
            const active =
              item.path === '/'
                ? currentPath === '/'
                : !item.path.includes('#') && currentPath.startsWith(item.path);
            return (
              <button
                key={item.path}
                type="button"
                data-active={active ? 'true' : 'false'}
                onClick={() => handleNav(item.path)}
                className={`nav-underline whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action — rounded pill with rising fill & arrow disc */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="btn-pill-primary px-5 py-2.5 text-xs font-medium group"
          >
            <span>{hasWhatsapp ? 'Falar no WhatsApp' : 'Solicitar Simulação'}</span>
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 text-[var(--text-primary)] cursor-pointer w-11 h-11 inline-flex items-center justify-center transition-transform active:scale-95"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border-hairline)] liquid-glass-light px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNav(item.path)}
              className="block w-full text-left py-2.5 text-sm font-medium text-[var(--text-primary)] border-b border-[var(--border-hairline)] last:border-b-0"
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              handlePrimaryAction();
            }}
            className="btn-pill-primary w-full mt-3 py-3 px-5 text-sm font-medium"
          >
            {hasWhatsapp ? 'Falar no WhatsApp' : 'Solicitar Simulação'}
          </button>
        </div>
      )}
    </header>
  );
};
