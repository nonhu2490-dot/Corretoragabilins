import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import {
  fetchLandingPageBySlug,
  fetchLaunchById,
  trackAnalyticsEvent,
} from '../lib/firestoreService';
import { updatePageSeo } from '../lib/seo';
import { LeadForm } from '../components/LeadForm';
import type { LandingPage, Launch } from '../types/domain';

interface LandingOfferPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const LandingOfferPage: React.FC<LandingOfferPageProps> = ({
  slug,
  onNavigate,
}) => {
  const { tenantId, tenantConfig, isAdmin } = useAppContext();
  const [lp, setLp] = useState<LandingPage | null>(null);
  const [launch, setLaunch] = useState<Launch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchLandingPageBySlug(tenantId, slug, isAdmin)
      .then(async (foundLp) => {
        if (!active) return;
        setLp(foundLp);
        if (foundLp) {
          trackAnalyticsEvent(
            tenantId,
            tenantConfig.ownerUid,
            'landing_view',
            foundLp.id,
          );
          const foundLaunch = await fetchLaunchById(foundLp.launchId).catch(() => null);
          if (active) setLaunch(foundLaunch);
          updatePageSeo({
            title: foundLp.seoTitle || `${foundLp.title} — ${tenantConfig.commercialName}`,
            description: foundLp.seoDescription || foundLp.subheadline || foundLp.headline,
            imageUrl: foundLaunch?.mediaGallery?.[0]?.url,
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tenantId, slug, tenantConfig, isAdmin]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20">
        <div className="h-96 bg-[var(--bg-surface)] rounded-[var(--radius-card)] animate-pulse" />
      </div>
    );
  }

  if (!lp) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold">Página de oferta indisponível</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Esta página pode estar despublicada ou o endereço foi alterado.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/lancamentos')}
          className="btn-pill-primary px-6 py-3 text-sm font-medium"
        >
          Ver Imóveis Disponíveis
        </button>
      </div>
    );
  }

  const coverUrl =
    launch?.mediaGallery?.[0]?.url ||
    '/src/assets/images/hero_gabilins_sp_1798486332465.jpg';

  return (
    <div className="bg-[var(--bg-canvas)] w-full max-w-full overflow-x-clip">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <div className="text-xs font-medium text-[var(--accent-primary)]">
              {tenantConfig.commercialName} · Condição Especial de Lançamento
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-tight headline-balance">
              {lp.headline}
            </h1>
            {lp.subheadline && (
              <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                {lp.subheadline}
              </p>
            )}
          </div>

          <div className="relative aspect-[16/10] rounded-[var(--radius-card)] overflow-hidden bg-[var(--bg-subtle)]">
            <img
              src={coverUrl}
              alt={lp.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          {lp.highlights && lp.highlights.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-xl font-semibold">Destaques do Projeto</h2>
              <ul className="space-y-2.5">
                {lp.highlights.map((h, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]"
                  >
                    <Check className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {launch && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate(`/lancamento/${launch.slug}`)}
                className="px-5 py-2.5 text-sm font-medium bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-[var(--radius-btn)] hover:opacity-90 cursor-pointer"
              >
                Ver ficha técnica completa
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="p-6 sm:p-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-semibold">
                {lp.ctaText || 'Solicite sua simulação'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Atendimento direto com {tenantConfig.brokerName}.
              </p>
            </div>
            <LeadForm
              launchId={launch?.id}
              launchTitle={launch?.title || lp.title}
              landingPageId={lp.id}
              defaultInterestType="oferta_lp"
              ctaLabel={lp.ctaText || 'Quero Receber Condições'}
              sourcePath={`/oferta/${lp.slug}`}
            />
          </div>
        </div>
      </section>
    </div>
  );
};
