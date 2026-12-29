import React, { useEffect } from 'react';
import { Instagram, MapPin, ArrowUpRight } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { LeadForm } from '../components/LeadForm';
import {
  BlurRevealText,
  ClipReveal,
  MagneticButton,
  SpotlightSurface,
} from '../components/MotionEffects';
import { updatePageSeo } from '../lib/seo';

const DEFAULT_BROKER_PORTRAIT = '/corretora-gabi-lins.jpg';

const LEGACY_BROKER_PHOTOS = new Set([
  '/src/assets/images/broker_gabilins_portrait_1798486332594.jpg',
  '/src/assets/images/corretora_editorial_bg_1795725925535.jpg',
  '/corretora-dilciane.png',
  '/corretor-abelardo.jpg',
  '/corretor-abelardo.png',
  '/corretora-thirzar.jpg',
]);

export const AboutPage: React.FC = () => {
  const { tenantConfig } = useAppContext();

  useEffect(() => {
    updatePageSeo({
      title: `Sobre ${tenantConfig.brokerName} — ${tenantConfig.commercialName}`,
      description:
        tenantConfig.bio ||
        'Corretora de imóveis em Samambaia Sul e Brasília/DF — RE/MAX Prospera (CRECI 33381/DF).',
    });
  }, [tenantConfig]);

  const brokerPhotoSrc =
    tenantConfig.brokerPhotoUrl && !LEGACY_BROKER_PHOTOS.has(tenantConfig.brokerPhotoUrl.trim())
      ? tenantConfig.brokerPhotoUrl
      : DEFAULT_BROKER_PORTRAIT;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14 sm:space-y-16 overflow-x-clip">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
        <div className="lg:col-span-5 flex justify-center lg:justify-start min-w-0">
          <ClipReveal className="w-full max-w-[480px] aspect-[1280/1182] rounded-[1.5rem] overflow-hidden bg-[var(--bg-subtle)] border border-[var(--border-hairline)] shadow-[0_24px_60px_-30px_rgba(28,25,23,0.34)]">
            <img
              src={brokerPhotoSrc}
              alt={`${tenantConfig.brokerName} — Corretora de Imóveis RE/MAX Prospera em Brasília/DF`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center block"
            />
          </ClipReveal>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center space-y-6 min-w-0">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[var(--accent-secondary)]">
              Perfil Profissional · RE/MAX Prospera · Brasília/DF
            </div>
            <BlurRevealText
              as="h1"
              immediate
              text={tenantConfig.brokerName}
              className="font-display text-3xl sm:text-5xl font-semibold tracking-tight"
            />
            <div className="text-sm text-[var(--text-secondary)] flex flex-wrap items-center gap-2">
              <span>{tenantConfig.instagramHandle || '@gabilins.corretora'}</span>
              {tenantConfig.creci && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>CRECI {tenantConfig.creci}</span>
                </>
              )}
              {tenantConfig.city && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {tenantConfig.city}
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="text-lg text-[var(--text-primary)] leading-relaxed">
            {tenantConfig.bio}
          </p>

          {tenantConfig.story && (
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
              {tenantConfig.story}
            </p>
          )}

          {tenantConfig.regions && (
            <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] text-sm">
              <span className="font-semibold">Regiões de atuação: </span>
              <span className="text-[var(--text-secondary)]">{tenantConfig.regions}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
            {tenantConfig.instagramUrl && (
              <MagneticButton className="w-full sm:w-auto">
                <a
                  href={tenantConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill-primary w-full sm:w-auto px-6 py-3 text-sm font-medium"
                >
                  <Instagram className="w-4 h-4 shrink-0" />
                  <span>Acompanhar {tenantConfig.instagramHandle || '@gabilins.corretora'}</span>
                </a>
              </MagneticButton>
            )}
            {tenantConfig.whatsapp && (
              <a
                href={`https://wa.me/55${tenantConfig.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
                  `Olá ${tenantConfig.brokerName}! Vim pelo site e gostaria de uma consultoria imobiliária.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill-secondary w-full sm:w-auto px-6 py-3 text-sm font-medium"
              >
                WhatsApp {tenantConfig.phone || '(61) 98202-9229'}
              </a>
            )}
            {tenantConfig.domain && (
              <a
                href={
                  tenantConfig.domain.startsWith('http')
                    ? tenantConfig.domain
                    : `https://${tenantConfig.domain}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill-secondary w-full sm:w-auto px-6 py-3 text-sm font-medium break-all"
              >
                <span>{tenantConfig.domain.replace(/^https?:\/\//, '')}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--border-hairline)] pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-3">
          <BlurRevealText
            text={`Fale diretamente com ${tenantConfig.brokerName}`}
            className="font-display text-3xl font-semibold"
          />
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Envie suas dúvidas sobre compra, venda em parceria RE/MAX, avaliação ou novos lançamentos em Samambaia Sul e em todo o Distrito Federal.
          </p>
        </div>
        <SpotlightSurface className="lg:col-span-7 p-6 sm:p-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)]">
          <LeadForm ctaLabel="Enviar Mensagem" sourcePath="/sobre" />
        </SpotlightSurface>
      </section>
    </div>
  );
};
