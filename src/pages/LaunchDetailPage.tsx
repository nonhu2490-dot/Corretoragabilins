import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Share2, MapPin, Expand } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { fetchLaunchBySlug, trackAnalyticsEvent } from '../lib/firestoreService';
import { updatePageSeo } from '../lib/seo';
import { LightboxGallery } from '../components/LightboxGallery';
import { LeadForm } from '../components/LeadForm';
import { LaunchCard } from '../components/LaunchCard';
import { isDemoLaunch } from '../data/demoLaunches';
import {
  type Launch,
  LAUNCH_STATUS_LABELS,
  LAUNCH_CATEGORY_LABELS,
  formatCurrencyBRL,
} from '../types/domain';

interface LaunchDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const LaunchDetailPage: React.FC<LaunchDetailPageProps> = ({
  slug,
  onNavigate,
}) => {
  const { tenantId, tenantConfig, launches, isAdmin } = useAppContext();
  const [launch, setLaunch] = useState<Launch | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const localMatch = launches.find((l) => l.slug === slug);
    if (localMatch) {
      setLaunch(localMatch);
      setLoading(false);
      if (isDemoLaunch(localMatch)) {
        return () => {
          active = false;
        };
      }
    }
    if (slug.startsWith('demo-')) {
      setLaunch(localMatch ?? null);
      setLoading(false);
      return () => {
        active = false;
      };
    }
    fetchLaunchBySlug(tenantId, slug, isAdmin)
      .then((res) => {
        if (!active) return;
        setLaunch(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tenantId, slug, launches, isAdmin]);

  useEffect(() => {
    if (!launch) return;
    if (!isDemoLaunch(launch)) {
      trackAnalyticsEvent(tenantId, tenantConfig.ownerUid, 'launch_view', launch.id);
    }
    updatePageSeo({
      title: launch.seoTitle || `${launch.title} — ${tenantConfig.commercialName}`,
      description:
        launch.seoDescription ||
        launch.commercialCopy?.slice(0, 155) ||
        `${launch.title} em ${[launch.neighborhood, launch.city].filter(Boolean).join(', ')}.`,
      imageUrl: launch.mediaGallery?.[0]?.url,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Residence',
        name: launch.title,
        description: launch.seoDescription || launch.description,
        address: {
          '@type': 'PostalAddress',
          addressLocality: launch.city || undefined,
          streetAddress: launch.address || undefined,
          addressCountry: 'BR',
        },
      },
    });
  }, [launch, tenantId, tenantConfig]);

  const similarLaunches = useMemo(() => {
    if (!launch) return [];
    return launches
      .filter((l) => l.id !== launch.id && l.published)
      .slice(0, 3);
  }, [launches, launch]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share && launch) {
      try {
        await navigator.share({ title: launch.title, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
        <div className="h-96 bg-[var(--bg-surface)] rounded-[var(--radius-card)] animate-pulse" />
      </div>
    );
  }

  if (!launch) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold">Lançamento não encontrado</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Este empreendimento pode ter sido removido ou ainda está em rascunho.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/lancamentos')}
          className="px-5 py-2.5 text-sm font-medium bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-[var(--radius-btn)] cursor-pointer"
        >
          Voltar ao Catálogo
        </button>
      </div>
    );
  }

  const gallery = launch.mediaGallery || [];
  const floorPlans = launch.floorPlans || [];
  const allVisuals = [...gallery, ...floorPlans];
  const cleanWa = (tenantConfig.whatsapp || '').replace(/\D/g, '');
  const hasWa = cleanWa.length >= 10;
  const isDemo = isDemoLaunch(launch);

  return (
    <div className="bg-[var(--bg-canvas)] w-full max-w-full overflow-x-clip">
      {isDemo && (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
            <span>
              Imóvel de demonstração — substituído automaticamente assim que o primeiro imóvel real for publicado.
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap cursor-pointer"
            >
              Cadastrar imóvel real
            </button>
          </div>
        </div>
      )}
      {/* Top Breadcrumb & Actions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('/lancamentos')}
          className="btn-pill-secondary px-4 py-2 text-xs font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Catálogo de Imóveis</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleShare}
            className="btn-pill-secondary px-4 py-2 text-xs font-medium"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copiedUrl ? 'Link copiado' : 'Compartilhar'}</span>
          </button>
        </div>
      </div>

      {/* Hero Cover + Thumbnails */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div
            onClick={() => {
              if (gallery.length > 0) {
                setLightboxIndex(0);
                setLightboxOpen(true);
              }
            }}
            className="lg:col-span-8 relative aspect-[16/10] rounded-[var(--radius-card)] overflow-hidden bg-[var(--bg-subtle)] cursor-pointer group"
          >
            {gallery[0]?.url ? (
              <img
                src={gallery[0].url}
                alt={gallery[0].caption || launch.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            ) : (
              <img
                src="/src/assets/images/hero_gabilins_sp_1798486332465.jpg"
                alt={launch.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            )}
            {gallery.length > 0 && (
              <div className="absolute bottom-4 right-4 px-4 py-2 text-xs font-medium liquid-glass-dark text-white rounded-full inline-flex items-center gap-1.5">
                <Expand className="w-3.5 h-3.5" />
                <span>Ver galeria ({allVisuals.length})</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-4">
            {gallery.slice(1, 3).map((img, i) => (
              <div
                key={`${img.url}-${i}`}
                onClick={() => {
                  setLightboxIndex(i + 1);
                  setLightboxOpen(true);
                }}
                className="relative aspect-[16/10] lg:aspect-auto lg:h-full rounded-[var(--radius-card)] overflow-hidden bg-[var(--bg-subtle)] cursor-pointer"
              >
                <img
                  src={img.url}
                  alt={img.roomLabel || launch.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
                {img.roomLabel && (
                  <div className="absolute bottom-2.5 left-3 px-2 py-0.5 text-[11px] bg-black/70 text-white rounded">
                    {img.roomLabel}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Inquiry Sidebar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-10">
          {/* Header Metadata */}
          <div className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
            <div className="text-xs text-[var(--text-secondary)] flex flex-wrap items-center gap-2">
              <span>{LAUNCH_STATUS_LABELS[launch.status]}</span>
              <span aria-hidden="true">·</span>
              <span>{LAUNCH_CATEGORY_LABELS[launch.category]}</span>
              {launch.developer && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{launch.developer}</span>
                </>
              )}
              {launch.code && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">Cód. {launch.code}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance">
              {launch.title}
            </h1>

            {(launch.neighborhood || launch.city) && (
              <div className="inline-flex items-start gap-1.5 text-sm text-[var(--text-secondary)] max-w-full">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="break-words min-w-0">{[launch.address, launch.neighborhood, launch.city].filter(Boolean).join(', ')}</span>
              </div>
            )}

            <div className="font-mono-num text-2xl font-semibold text-[var(--accent-primary)] pt-2">
              {launch.priceLabel ||
                (launch.priceMin && launch.priceMin > 0
                  ? `A partir de ${formatCurrencyBRL(launch.priceMin)}`
                  : 'Condições sob consulta')}
            </div>
          </div>

          {/* Technical Specs Table */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-[var(--border-hairline)] pb-8">
            <div>
              <div className="text-xs text-[var(--text-secondary)]">Área Privativa</div>
              <div className="font-mono-num text-base font-semibold mt-0.5">
                {launch.areaMin
                  ? launch.areaMax && launch.areaMax > launch.areaMin
                    ? `${launch.areaMin} a ${launch.areaMax} m²`
                    : `${launch.areaMin} m²`
                  : 'Sob consulta'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)]">Dormitórios</div>
              <div className="font-mono-num text-base font-semibold mt-0.5">
                {launch.bedrooms || '—'}
                {launch.suites ? ` (${launch.suites} suíte)` : ''}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)]">Vagas</div>
              <div className="font-mono-num text-base font-semibold mt-0.5">
                {launch.parkingSpots ?? '—'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-secondary)]">Previsão de Entrega</div>
              <div className="font-mono-num text-base font-semibold mt-0.5">
                {launch.deliveryForecast || 'A confirmar'}
              </div>
            </div>
          </div>

          {/* Commercial Copy / Description */}
          {(launch.commercialCopy || launch.description) && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold">Sobre o Lançamento</h2>
              <div className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                {launch.commercialCopy || launch.description}
              </div>
            </div>
          )}

          {/* Payment & Financing Conditions */}
          {(launch.mcmvConditions || launch.fgtsAccepted || launch.entryFacilitated) && (
            <div className="p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-3">
              <h2 className="font-display text-xl font-semibold">
                Condições de Pagamento &amp; Financiamento
              </h2>
              <div className="text-xs text-[var(--accent-primary)] font-medium flex flex-wrap gap-3">
                {launch.fgtsAccepted && <span>· Aceita FGTS</span>}
                {launch.entryFacilitated && <span>· Entrada Facilitada</span>}
              </div>
              {launch.mcmvConditions && (
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                  {launch.mcmvConditions}
                </p>
              )}
            </div>
          )}

          {/* Differentials */}
          {launch.differentials && launch.differentials.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold">Diferenciais do Empreendimento</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[var(--text-secondary)]">
                {launch.differentials.map((item, idx) => (
                  <li key={idx} className="py-1.5 border-b border-[var(--border-hairline)]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Floor Plans */}
          {floorPlans.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold">Plantas do Empreendimento</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {floorPlans.map((plan, idx) => (
                  <div
                    key={`${plan.url}-${idx}`}
                    onClick={() => {
                      setLightboxIndex(gallery.length + idx);
                      setLightboxOpen(true);
                    }}
                    className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] overflow-hidden cursor-pointer"
                  >
                    <img
                      src={plan.url}
                      alt={plan.caption || `Planta ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[4/3] object-contain bg-white p-2"
                    />
                    {plan.caption && (
                      <div className="px-4 py-2 text-xs text-[var(--text-secondary)]">
                        {plan.caption}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Video */}
          {launch.videoUrl && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold">Vídeo de Apresentação</h2>
              <video
                src={launch.videoUrl}
                controls
                className="w-full rounded-[var(--radius-card)] border border-[var(--border-hairline)]"
              />
            </div>
          )}

          {/* Authorized Map Link */}
          {launch.showMap && launch.address && (
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-semibold">Localização</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                {[launch.address, launch.neighborhood, launch.city].filter(Boolean).join(', ')}
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  [launch.address, launch.neighborhood, launch.city].filter(Boolean).join(', '),
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent-primary)] underline"
              >
                <MapPin className="w-4 h-4" />
                <span>Abrir localização no Google Maps</span>
              </a>
            </div>
          )}
        </div>

        {/* Sticky Lead Sidebar */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 p-6 sm:p-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-medium text-[var(--accent-primary)]">
                Atendimento Direto
              </div>
              <h2 className="font-display text-2xl font-semibold">
                Simule este lançamento
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Receba tabela atualizada, fluxo de entrada e simulação de financiamento com {tenantConfig.brokerName}.
              </p>
            </div>

            <LeadForm
              launchId={isDemo ? undefined : launch.id}
              launchTitle={launch.title}
              ctaLabel="Receber Simulação e Tabela"
            />

            {hasWa && (
              <a
                href={`https://wa.me/55${cleanWa}?text=${encodeURIComponent(
                  `Olá! Tenho interesse no lançamento ${launch.title} (${window.location.href}).`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (!isDemo) {
                    trackAnalyticsEvent(
                      tenantId,
                      tenantConfig.ownerUid,
                      'whatsapp_click',
                      launch.id,
                    );
                  }
                }}
                className="btn-pill-secondary w-full py-3 px-5 text-xs sm:text-sm font-medium"
              >
                Conversar pelo WhatsApp
              </a>
            )}
          </div>
        </aside>
      </section>

      {/* Similar Launches */}
      {similarLaunches.length > 0 && (
        <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
            <h2 className="font-display text-2xl font-semibold">Outros lançamentos</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {similarLaunches.map((item) => (
                <LaunchCard
                  key={item.id}
                  launch={item}
                  whatsapp={tenantConfig.whatsapp}
                  onOpenDetail={(s) => onNavigate(`/lancamento/${s}`)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <LightboxGallery
        items={allVisuals}
        initialIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
};
