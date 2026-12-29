import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { motion } from 'motion/react';
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  Instagram,
  MapPin,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { LaunchCard } from '../components/LaunchCard';
import { LeadForm } from '../components/LeadForm';
import {
  BlurRevealText,
  ClipReveal,
  MagneticButton,
  SpotlightSurface,
  VelocityMarquee,
} from '../components/MotionEffects';
import { McmvSimulatorStudio } from '../components/McmvSimulatorStudio';
import { McmvJourneyAndFaq } from '../components/McmvJourneyAndFaq';
import { NeighborhoodShowcase } from '../components/NeighborhoodShowcase';
import {
  LAUNCH_CATEGORY_LABELS,
  LAUNCH_STATUS_LABELS,
  formatCurrencyBRL,
} from '../types/domain';
import { updatePageSeo } from '../lib/seo';
import { trackAnalyticsEvent } from '../lib/firestoreService';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const DEFAULT_HERO_SP = '/src/assets/images/hero_gabilins_sp_1798486332465.jpg';
const DEFAULT_BROKER_PORTRAIT = '/corretora-gabi-lins.jpg';

const LEGACY_BROKER_PHOTOS = new Set([
  '/src/assets/images/broker_gabilins_portrait_1798486332594.jpg',
  '/src/assets/images/corretora_editorial_bg_1795725925535.jpg',
  '/corretora-dilciane.png',
  '/corretor-abelardo.jpg',
  '/corretor-abelardo.png',
  '/corretora-thirzar.jpg',
]);

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const {
    tenantConfig,
    tenantId,
    launches,
    isShowingDemoLaunches,
    testimonials,
    loadingPublic,
  } = useAppContext();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroParallaxRef = useRef<HTMLDivElement | null>(null);

  // Quick Hero Search state
  const [searchCity, setSearchCity] = useState('');
  const [searchStatus, setSearchStatus] = useState('');
  const [searchMaxPrice, setSearchMaxPrice] = useState('');

  // Simulator prefill state
  const [prefillIncome, setPrefillIncome] = useState('');
  const [prefillFgts, setPrefillFgts] = useState('');
  const [prefillNote, setPrefillNote] = useState('');

  useEffect(() => {
    updatePageSeo({
      title: `${tenantConfig.commercialName} — Samambaia Sul & Brasília/DF`,
      description:
        tenantConfig.bio ||
        'Corretora de imóveis em Samambaia Sul e Brasília/DF — Gabriela Lins (@gabilins.corretora · CRECI 33381/DF · RE/MAX Prospera). Parceria na venda e atendimento direto no WhatsApp.',
      imageUrl: tenantConfig.heroImageUrl || DEFAULT_HERO_SP,
    });
  }, [tenantConfig]);

  // Lenis smooth scroll + GSAP ScrollTrigger cinematic choreography
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.92,
        stagger: 0.09,
        ease: 'power3.out',
      });

      if (heroParallaxRef.current) {
        gsap.to(heroParallaxRef.current, {
          scale: 1.09,
          yPercent: 9,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((el) => {
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.88,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, []);

  const featuredLaunches = useMemo(() => {
    const featured = launches.filter((l) => l.featured);
    return (featured.length > 0 ? featured : launches).slice(0, 6);
  }, [launches]);

  const leadLaunch = featuredLaunches[0];
  const secondaryLaunches = featuredLaunches.slice(1);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCity.trim()) params.set('local', searchCity.trim());
    if (searchStatus) params.set('status', searchStatus);
    if (searchMaxPrice) params.set('maxPrice', searchMaxPrice);
    const qs = params.toString();
    onNavigate(qs ? `/lancamentos?${qs}` : '/lancamentos');
  };

  const handleNavigateRegion = (regionQuery: string) => {
    onNavigate(`/lancamentos?local=${encodeURIComponent(regionQuery)}`);
  };

  const handleApplySimulation = (income: string, fgts: string, note: string) => {
    setPrefillIncome(income);
    setPrefillFgts(fgts);
    setPrefillNote(note);
    document.getElementById('atendimento')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToForm = () => {
    document.getElementById('atendimento')?.scrollIntoView({ behavior: 'smooth' });
  };

  const cleanWa = (tenantConfig.whatsapp || '').replace(/\D/g, '');
  const hasWa = cleanWa.length >= 10;
  const brokerPhotoSrc =
    tenantConfig.brokerPhotoUrl && !LEGACY_BROKER_PHOTOS.has(tenantConfig.brokerPhotoUrl.trim())
      ? tenantConfig.brokerPhotoUrl
      : DEFAULT_BROKER_PORTRAIT;

  const isCustomDefaultHeroTitle =
    !tenantConfig.heroTitle ||
    tenantConfig.heroTitle.trim() ===
      'Seu imóvel em Samambaia Sul e Brasília com a força RE/MAX Prospera.';

  return (
    <div ref={rootRef} className="bg-[var(--bg-canvas)] text-[var(--text-primary)] w-full max-w-full overflow-x-clip">
      {/* 1. Cinematic Twilight Editorial Hero */}
      <section className="hero-section editorial-grain relative min-h-[88svh] sm:min-h-[92vh] flex items-end overflow-hidden bg-[var(--hero-scrim-base)] text-white">
        <div
          ref={heroParallaxRef}
          className="absolute inset-0 w-full h-full will-change-transform"
        >
          <img
            src={tenantConfig.heroImageUrl || DEFAULT_HERO_SP}
            alt="Fachada contemporânea de alto padrão ao entardecer em Brasília"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover ken-burns-ambient"
          />
        </div>

        {/* Measured editorial lighting & architectural grid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.045] pointer-events-none bg-[linear-gradient(to_right,rgba(255,255,255,0.32)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.32)_1px,transparent_1px)] bg-[size:80px_80px]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, var(--hero-scrim-base) 0%, color-mix(in srgb, var(--hero-scrim-base) 52%, transparent) 52%, rgba(0,0,0,0.26) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 pb-8 sm:pb-14 space-y-8 sm:space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-5 sm:space-y-6 min-w-0">
              <p className="hero-stagger text-xs sm:text-sm tracking-[0.04em] sm:tracking-[0.06em] text-[var(--accent-gold-soft)] break-words">
                {tenantConfig.brokerName} · {tenantConfig.instagramHandle || '@gabilins.corretora'} · CRECI {tenantConfig.creci || '33381/DF'} · RE/MAX Prospera · Brasília/DF
              </p>

              {isCustomDefaultHeroTitle ? (
                <h1 className="hero-stagger font-display text-[clamp(2.05rem,6.6vw,4.9rem)] font-medium leading-[1.04] tracking-tight headline-balance">
                  Seu imóvel em{' '}
                  <em className="italic font-normal text-[var(--accent-gold-soft)]">Brasília e Samambaia</em>{' '}
                  com a força RE/MAX Prospera.
                </h1>
              ) : (
                <BlurRevealText
                  as="h1"
                  immediate
                  delayOffset={0.12}
                  text={tenantConfig.heroTitle || ''}
                  className="font-display text-[clamp(1.95rem,5.8vw,4.5rem)] font-medium leading-[1.05] tracking-tight"
                />
              )}

              <p className="hero-stagger text-sm sm:text-base text-white/84 max-w-2xl leading-relaxed">
                {tenantConfig.heroSubtitle}
              </p>

              <div className="hero-stagger flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <MagneticButton className="w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => onNavigate('/lancamentos')}
                    className="btn-pill-accent w-full sm:w-auto px-6 sm:px-7 py-3.5 text-sm font-medium group"
                  >
                    <span>Explorar Portfólio</span>
                    <span className="btn-arrow-disc shrink-0">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </MagneticButton>

                {hasWa && (
                  <MagneticButton strength={0.18} className="w-full sm:w-auto">
                    <a
                      href={`https://wa.me/55${cleanWa}?text=${encodeURIComponent(
                        `Olá ${tenantConfig.brokerName}! Vi o site e gostaria de uma consultoria imobiliária.`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackAnalyticsEvent(
                          tenantId,
                          tenantConfig.ownerUid,
                          'whatsapp_click',
                          'hero_cta',
                        )
                      }
                      className="btn-pill-glass w-full sm:w-auto px-6 py-3.5 text-sm font-medium group"
                    >
                      <span>WhatsApp Direto</span>
                      <span className="btn-arrow-disc shrink-0">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </a>
                  </MagneticButton>
                )}
              </div>
            </div>

            {/* Quiet Liquid Glass Editorial Side Note */}
            <div className="hidden lg:flex lg:col-span-4 justify-end hero-stagger">
              <div className="w-full max-w-xs liquid-glass-dark rounded-[1.5rem] p-6 space-y-4">
                <div className="flex items-center justify-between text-[11px] tracking-[0.12em] uppercase text-[var(--accent-gold-soft)]">
                  <span>RE/MAX Prospera</span>
                  <span className="font-mono-num">Brasília · DF</span>
                </div>
                <p className="text-sm font-normal text-white/90 leading-relaxed">
                  Parceria na venda: mais profissionais trabalhando por você em Samambaia Sul, Águas Claras, Taguatinga e em todo o DF.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('simulador')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="btn-pill-glass w-full py-2.5 px-4 text-xs font-medium group"
                >
                  <span>Abrir Simulador Financeiro</span>
                  <span className="btn-arrow-disc">
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Floating Liquid Glass Quick Search Dock */}
          <form
            onSubmit={handleQuickSearch}
            className="hero-stagger liquid-glass-light text-[var(--text-primary)] rounded-[1.5rem] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end"
          >
            <div className="lg:col-span-4">
              <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1.5 pl-3">
                Bairro ou Cidade
              </label>
              <input
                type="text"
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                placeholder="Samambaia Sul, Águas Claras, Taguatinga..."
                className="w-full px-4 py-2.5 text-sm bg-[var(--bg-surface)]/95 border border-[var(--border-hairline)] rounded-full focus:outline-none focus:border-[var(--accent-secondary)] transition-colors"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1.5 pl-3">
                Estágio do Imóvel
              </label>
              <select
                value={searchStatus}
                onChange={(e) => setSearchStatus(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-[var(--bg-surface)]/95 border border-[var(--border-hairline)] rounded-full focus:outline-none focus:border-[var(--accent-secondary)] transition-colors"
              >
                <option value="">Todos os estágios</option>
                <option value="lancamento">Lançamento</option>
                <option value="em_obras">Em Obras</option>
                <option value="entrega_prevista">Entrega Prevista</option>
                <option value="pronto">Pronto para Morar</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1.5 pl-3">
                Investimento máximo (R$)
              </label>
              <select
                value={searchMaxPrice}
                onChange={(e) => setSearchMaxPrice(e.target.value)}
                className="w-full px-4 py-2.5 text-sm font-mono-num bg-[var(--bg-surface)]/95 border border-[var(--border-hairline)] rounded-full focus:outline-none focus:border-[var(--accent-secondary)] transition-colors"
              >
                <option value="">Qualquer faixa</option>
                <option value="350000">Até R$ 350.000</option>
                <option value="550000">Até R$ 550.000</option>
                <option value="900000">Até R$ 900.000</option>
                <option value="1500000">Até R$ 1.500.000</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                className="btn-pill-primary w-full py-2.5 px-5 text-sm font-medium"
              >
                <Search className="w-4 h-4" />
                <span>Filtrar</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 2. Scroll-Velocity Reactive Value Ribbon */}
      <VelocityMarquee
        items={[
          'Samambaia Sul & Brasília/DF',
          'RE/MAX Prospera · CRECI 33381/DF',
          'Parceria na Venda',
          'Atendimento Direto no WhatsApp',
          'gabrielalins.remax.com.br',
        ]}
      />

      {/* 3. Asymmetric Editorial Portfolio Showcase */}
      <section className="reveal-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[var(--border-hairline)] pb-7">
          <div className="space-y-2.5 max-w-2xl">
            <div className="text-xs font-medium tracking-[0.06em] text-[var(--accent-secondary)]">
              Portfólio em Destaque
            </div>
            <BlurRevealText
              text="Oportunidades escolhidas para morar ou investir"
              className="font-display text-[1.95rem] sm:text-5xl font-semibold tracking-tight leading-[1.08]"
            />
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/lancamentos')}
            className="btn-pill-secondary w-full sm:w-auto px-5 py-2.5 text-xs sm:text-sm font-medium group shrink-0"
          >
            <span>Ver catálogo completo</span>
            <span className="btn-arrow-disc">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        {loadingPublic ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] animate-pulse"
              />
            ))}
          </div>
        ) : featuredLaunches.length > 0 ? (
          <div className="space-y-8">
            {isShowingDemoLaunches && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border border-[var(--border-hairline)] bg-[var(--bg-subtle)] rounded-2xl text-xs text-[var(--text-secondary)]">
                <span>
                  Exibindo 3 imóveis de demonstração · Eles desaparecem automaticamente ao cadastrar o primeiro imóvel real.
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('/admin')}
                  className="btn-pill-secondary px-4 py-1.5 text-xs font-medium"
                >
                  Acessar painel
                </button>
              </div>
            )}

            {/* Lead Asymmetric Architectural Feature Card */}
            {leadLaunch && (
              <SpotlightSurface className="group border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[1.5rem] overflow-hidden shadow-[0_24px_60px_-34px_rgba(28,25,23,0.22)]">
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div
                    onClick={() => onNavigate(`/lancamento/${leadLaunch.slug}`)}
                    className="lg:col-span-7 relative min-h-[300px] sm:min-h-[420px] overflow-hidden cursor-pointer bg-[var(--bg-subtle)]"
                  >
                    <img
                      src={leadLaunch.mediaGallery?.[0]?.url || DEFAULT_HERO_SP}
                      alt={leadLaunch.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-xs text-white/95">
                      <span>{LAUNCH_STATUS_LABELS[leadLaunch.status]}</span>
                      {leadLaunch.code && (
                        <span className="font-mono-num opacity-85">Cód. {leadLaunch.code}</span>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-5 p-5 sm:p-10 flex flex-col justify-between gap-6 min-w-0">
                    <div className="space-y-4">
                      <div className="text-xs text-[var(--text-secondary)] flex flex-wrap items-center gap-2">
                        <span className="text-[var(--accent-secondary)] font-medium">Destaque</span>
                        <span aria-hidden="true">·</span>
                        <span>{LAUNCH_CATEGORY_LABELS[leadLaunch.category]}</span>
                        {leadLaunch.deliveryForecast && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Entrega {leadLaunch.deliveryForecast}</span>
                          </>
                        )}
                      </div>

                      <h3
                        onClick={() => onNavigate(`/lancamento/${leadLaunch.slug}`)}
                        className="font-display text-3xl sm:text-4xl font-semibold leading-[1.08] cursor-pointer hover:text-[var(--accent-secondary)] transition-colors"
                      >
                        {leadLaunch.title}
                      </h3>

                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">
                        {leadLaunch.commercialCopy || leadLaunch.description}
                      </p>

                      <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-baseline justify-between gap-3">
                        <div className="font-mono-num text-xl font-semibold text-[var(--text-primary)]">
                          {leadLaunch.priceLabel ||
                            (leadLaunch.priceMin
                              ? `A partir de ${formatCurrencyBRL(leadLaunch.priceMin)}`
                              : 'Sob consulta')}
                        </div>
                        <div className="text-xs text-[var(--text-secondary)]">
                          {[leadLaunch.neighborhood, leadLaunch.city].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <MagneticButton>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/lancamento/${leadLaunch.slug}`)}
                          className="btn-pill-primary px-6 py-3 text-xs sm:text-sm font-medium group"
                        >
                          <span>Conhecer imóvel</span>
                          <span className="btn-arrow-disc">
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      </MagneticButton>
                      {hasWa && (
                        <a
                          href={`https://wa.me/55${cleanWa}?text=${encodeURIComponent(
                            `Olá! Quero saber mais sobre o imóvel ${leadLaunch.title}.`,
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            trackAnalyticsEvent(
                              tenantId,
                              tenantConfig.ownerUid,
                              'whatsapp_click',
                              leadLaunch.id,
                            )
                          }
                          className="btn-pill-secondary px-5 py-3 text-xs sm:text-sm font-medium"
                        >
                          WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </SpotlightSurface>
            )}

            {/* Secondary Balanced Architectural Frames */}
            {secondaryLaunches.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                {secondaryLaunches.map((launch, idx) => (
                  <motion.div
                    key={launch.id}
                    initial={{ opacity: 0, y: 24, filter: 'blur(4px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={{ once: true, amount: 0.14 }}
                    transition={{
                      duration: 0.65,
                      delay: idx * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <LaunchCard
                      launch={launch}
                      whatsapp={tenantConfig.whatsapp}
                      onOpenDetail={(slug) => onNavigate(`/lancamento/${slug}`)}
                      onTrackWhatsapp={(id) =>
                        trackAnalyticsEvent(tenantId, tenantConfig.ownerUid, 'whatsapp_click', id)
                      }
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <SpotlightSurface className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[1.5rem] overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 grid grid-cols-2 gap-1 bg-[var(--bg-subtle)] min-h-[300px]">
                <img
                  src="/src/assets/images/interior_ape_decorado_1795725924662.jpg"
                  alt="Apartamento decorado de lançamento residencial"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <img
                  src="/src/assets/images/lazer_condominio_piscina_1795725925027.jpg"
                  alt="Condomínio clube com área de lazer"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center space-y-5">
                <div className="text-xs font-medium text-[var(--accent-secondary)]">
                  Vitrine Autêntica em Preparação
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold headline-balance">
                  Nenhum imóvel publicado ainda
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Acesse o Painel Administrativo para enviar fotos reais, definir condições comerciais e publicar os imóveis de Gabriela Lins.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/admin')}
                    className="btn-pill-primary px-6 py-3 text-sm font-medium"
                  >
                    Cadastrar Primeiro Imóvel
                  </button>
                  <button
                    type="button"
                    onClick={scrollToForm}
                    className="btn-pill-secondary px-6 py-3 text-sm font-medium"
                  >
                    Solicitar Atendimento
                  </button>
                </div>
              </div>
            </div>
          </SpotlightSurface>
        )}
      </section>

      {/* 4. Deep Obsidian Signature Region Chapter */}
      <NeighborhoodShowcase onNavigateRegion={handleNavigateRegion} />

      {/* 5. Interactive Financial Planning Studio */}
      <McmvSimulatorStudio
        whatsapp={tenantConfig.whatsapp}
        commercialName={tenantConfig.commercialName}
        onApplyToLeadForm={handleApplySimulation}
        onTrackWhatsapp={() =>
          trackAnalyticsEvent(tenantId, tenantConfig.ownerUid, 'whatsapp_click', 'simulator_cta')
        }
      />

      {/* 6. Interactive 4-Step Journey + FAQ Accordion */}
      <McmvJourneyAndFaq onScrollToForm={scrollToForm} />

      {/* 7. Broker Editorial Spread (@gabilins.corretora) */}
      <section className="reveal-section border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
            <ClipReveal className="w-full max-w-[480px] aspect-[1280/1182] rounded-[1.5rem] overflow-hidden bg-[var(--bg-subtle)] border border-[var(--border-hairline)] shadow-[0_32px_74px_-34px_rgba(28,25,23,0.36)]">
              <img
                src={brokerPhotoSrc}
                alt={`${tenantConfig.brokerName} — Corretora de Imóveis RE/MAX Prospera em Brasília/DF`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center block transition-transform duration-700 hover:scale-[1.02]"
              />
            </ClipReveal>
            <p className="mt-4 text-xs text-[var(--text-secondary)]">
              {tenantConfig.brokerName} · CRECI {tenantConfig.creci || '33381/DF'} · RE/MAX Prospera · Brasília/DF
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center space-y-7">
            <div className="space-y-3 border-b border-[var(--border-hairline)] pb-6">
              <div className="text-xs font-medium tracking-[0.06em] text-[var(--accent-secondary)]">
                RE/MAX Prospera · Reconhecimento Distrito Federal
              </div>
              <BlurRevealText
                text={tenantConfig.brokerName}
                className="font-display text-[2.2rem] sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.04]"
              />
              <div className="text-sm text-[var(--text-secondary)] flex flex-wrap items-center gap-2">
                <span className="font-medium text-[var(--text-primary)]">
                  {tenantConfig.instagramHandle || '@gabilins.corretora'}
                </span>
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

            <blockquote className="font-display italic text-[1.45rem] sm:text-3xl text-[var(--text-primary)] leading-snug">
              “Corretora de imóveis, mãe, esposa e filha — com o compromisso de unir mais profissionais trabalhando por você na hora de comprar ou vender.”
            </blockquote>

            {tenantConfig.story && (
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                {tenantConfig.story}
              </p>
            )}

            {/* Asymmetric Consultancy Capabilities Bento */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-1">
              <SpotlightSurface className="sm:col-span-7 p-5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-2xl">
                <div className="space-y-1.5">
                  <div className="font-mono-num text-xs font-semibold text-[var(--accent-secondary)]">
                    01. Parceria na Venda RE/MAX
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Mais profissionais da rede RE/MAX Prospera trabalhando juntos para divulgar e fechar seu imóvel com segurança e agilidade.
                  </p>
                </div>
              </SpotlightSurface>

              <SpotlightSurface className="sm:col-span-5 p-5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-2xl">
                <div className="space-y-1.5">
                  <div className="font-mono-num text-xs font-semibold text-[var(--accent-secondary)]">
                    02. Captação &amp; Avaliação no DF
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Captação direcionada em Samambaia Sul, Águas Claras e Taguatinga com análise realista de mercado.
                  </p>
                </div>
              </SpotlightSurface>

              <SpotlightSurface className="sm:col-span-12 p-5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-2xl">
                <div className="space-y-1.5">
                  <div className="font-mono-num text-xs font-semibold text-[var(--accent-secondary)]">
                    03. Compra, Novos Lançamentos &amp; Acompanhamento
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Orientação completa na escolha do imóvel, simulação de financiamento, organização documental e tranquilidade até a entrega das chaves.
                  </p>
                </div>
              </SpotlightSurface>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
              <MagneticButton className="w-full sm:w-auto">
                <button
                  type="button"
                  onClick={scrollToForm}
                  className="btn-pill-primary w-full sm:w-auto px-7 py-3 text-sm font-medium group"
                >
                  <span>Agendar Consultoria</span>
                  <span className="btn-arrow-disc shrink-0">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </MagneticButton>

              <button
                type="button"
                onClick={() => onNavigate('/sobre')}
                className="btn-pill-secondary w-full sm:w-auto px-6 py-3 text-sm font-medium"
              >
                Conhecer Trajetória
              </button>

              {tenantConfig.instagramUrl && (
                <a
                  href={tenantConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill-secondary w-full sm:w-auto px-5 py-3 text-sm font-medium"
                >
                  <Instagram className="w-4 h-4 shrink-0" />
                  <span>{tenantConfig.instagramHandle || '@gabilins.corretora'}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Real Testimonials (only rendered when published in Firestore) */}
      {testimonials.length > 0 && (
        <section className="reveal-section border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-10">
            <div className="space-y-1">
              <div className="text-xs font-medium text-[var(--accent-secondary)]">
                Histórias Reais
              </div>
              <BlurRevealText
                text="Clientes atendidos"
                className="font-display text-3xl sm:text-4xl font-semibold"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <SpotlightSurface
                  key={t.id}
                  className="p-7 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-2xl flex flex-col justify-between gap-4"
                >
                  <blockquote className="flex flex-col justify-between gap-5 h-full">
                    <p className="font-display italic text-xl text-[var(--text-primary)] leading-snug">
                      “{t.quote}”
                    </p>
                    <footer className="text-xs text-[var(--text-secondary)]">
                      <div className="font-semibold text-[var(--text-primary)]">
                        {t.clientName}
                      </div>
                      {t.context && <div>{t.context}</div>}
                    </footer>
                  </blockquote>
                </SpotlightSurface>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Lead Capture Atelier */}
      <section
        id="atendimento"
        className="reveal-section border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-medium tracking-[0.06em] text-[var(--accent-secondary)]">
              Atendimento Personalizado
            </div>
            <BlurRevealText
              text="Solicite sua simulação ou busca sob medida"
              className="font-display text-[1.95rem] sm:text-5xl font-medium tracking-tight leading-[1.08]"
            />
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Conte o perfil de imóvel desejado, região de interesse em Samambaia Sul ou qualquer região do DF e disponibilidade de FGTS para receber uma seleção direcionada.
            </p>
          </div>

          <SpotlightSurface className="lg:col-span-7 p-5 sm:p-9 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[1.5rem] shadow-[0_24px_60px_-34px_rgba(28,25,23,0.18)] min-w-0">
            <LeadForm
              key={`${prefillIncome}-${prefillFgts}-${prefillNote}`}
              defaultIncome={prefillIncome}
              defaultFgts={prefillFgts}
              defaultMessage={prefillNote}
              ctaLabel="Solicitar Atendimento Gratuito"
            />
          </SpotlightSurface>
        </div>
      </section>
    </div>
  );
};
