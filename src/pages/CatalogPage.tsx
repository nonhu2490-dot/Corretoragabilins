import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { LaunchCard } from '../components/LaunchCard';
import { BlurRevealText, SpotlightSurface } from '../components/MotionEffects';
import { updatePageSeo } from '../lib/seo';
import { trackAnalyticsEvent } from '../lib/firestoreService';

interface CatalogPageProps {
  initialQuery?: string;
  onNavigate: (path: string) => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  initialQuery = '',
  onNavigate,
}) => {
  const { launches, isShowingDemoLaunches, loadingPublic, tenantConfig, tenantId } = useAppContext();

  const initParams = useMemo(() => new URLSearchParams(initialQuery), [initialQuery]);

  const [locationFilter, setLocationFilter] = useState(initParams.get('local') || '');
  const [statusFilter, setStatusFilter] = useState(initParams.get('status') || '');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [maxPrice, setMaxPrice] = useState(initParams.get('maxPrice') || '');
  const [minBedrooms, setMinBedrooms] = useState('');
  const [minParking, setMinParking] = useState('');
  const [minArea, setMinArea] = useState('');
  const [developerFilter, setDeveloperFilter] = useState('');
  const [onlyFgts, setOnlyFgts] = useState(false);
  const [onlyEntryFac, setOnlyEntryFac] = useState(false);

  useEffect(() => {
    updatePageSeo({
      title: `Catálogo de Lançamentos — ${tenantConfig.commercialName}`,
      description: `Filtre lançamentos, empreendimentos em obras e imóveis prontos por bairro, quartos, área e condições.`,
    });
  }, [tenantConfig.commercialName]);

  const developers = useMemo(() => {
    const set = new Set<string>();
    launches.forEach((l) => {
      if (l.developer) set.add(l.developer);
    });
    return Array.from(set).sort();
  }, [launches]);

  const filtered = useMemo(() => {
    return launches.filter((l) => {
      if (statusFilter && l.status !== statusFilter) return false;
      if (categoryFilter && l.category !== categoryFilter) return false;
      if (developerFilter && l.developer !== developerFilter) return false;

      if (locationFilter.trim()) {
        const needle = locationFilter.trim().toLowerCase();
        const hay = `${l.city || ''} ${l.neighborhood || ''} ${l.title}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }

      if (maxPrice) {
        const cap = Number(maxPrice);
        if (l.priceMin && l.priceMin > cap) return false;
      }

      if (minBedrooms) {
        if ((l.bedrooms || 0) < Number(minBedrooms)) return false;
      }

      if (minParking) {
        if ((l.parkingSpots || 0) < Number(minParking)) return false;
      }

      if (minArea) {
        if ((l.areaMin || 0) < Number(minArea)) return false;
      }

      if (onlyFgts && !l.fgtsAccepted) return false;
      if (onlyEntryFac && !l.entryFacilitated) return false;

      return true;
    });
  }, [
    launches,
    statusFilter,
    categoryFilter,
    developerFilter,
    locationFilter,
    maxPrice,
    minBedrooms,
    minParking,
    minArea,
    onlyFgts,
    onlyEntryFac,
  ]);

  const resetFilters = () => {
    setLocationFilter('');
    setStatusFilter('');
    setCategoryFilter('');
    setMaxPrice('');
    setMinBedrooms('');
    setMinParking('');
    setMinArea('');
    setDeveloperFilter('');
    setOnlyFgts(false);
    setOnlyEntryFac(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8 sm:space-y-10 overflow-x-clip">
      <div className="space-y-2 border-b border-[var(--border-hairline)] pb-6">
        <div className="text-xs font-medium text-[var(--accent-secondary)]">
          Portfólio Imobiliário
        </div>
        <BlurRevealText
          as="h1"
          immediate
          text="Imóveis e Empreendimentos"
          className="font-display text-3xl sm:text-4xl font-semibold tracking-tight"
        />
        <p className="text-sm text-[var(--text-secondary)]">
          Filtros diretos por região, estágio, área e investimento em Samambaia Sul e em todo o Distrito Federal.
        </p>
      </div>

      {/* Real Firestore Filter Bar */}
      <SpotlightSurface className="p-5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)]">
        <section className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Cidade, Bairro ou Nome
            </label>
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="Buscar por localização..."
              className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
            >
              <option value="">Todos</option>
              <option value="lancamento">Lançamento</option>
              <option value="em_obras">Em Obras</option>
              <option value="entrega_prevista">Entrega Prevista</option>
              <option value="pronto">Pronto para Morar</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Tipo
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
            >
              <option value="">Todos os tipos</option>
              <option value="apartamento">Apartamento</option>
              <option value="casa">Casa</option>
              <option value="condominio">Condomínio Clube</option>
              <option value="comercial">Comercial</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Faixa de preço máxima
            </label>
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
            >
              <option value="">Sem limite</option>
              <option value="220000">Até R$ 220.000</option>
              <option value="280000">Até R$ 280.000</option>
              <option value="350000">Até R$ 350.000</option>
              <option value="500000">Até R$ 500.000</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Quartos (mín.)
            </label>
            <select
              value={minBedrooms}
              onChange={(e) => setMinBedrooms(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
            >
              <option value="">Qualquer</option>
              <option value="1">1+ quarto</option>
              <option value="2">2+ quartos</option>
              <option value="3">3+ quartos</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Vagas (mín.)
            </label>
            <select
              value={minParking}
              onChange={(e) => setMinParking(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
            >
              <option value="">Qualquer</option>
              <option value="1">1+ vaga</option>
              <option value="2">2+ vagas</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Área mínima (m²)
            </label>
            <input
              type="number"
              min={0}
              value={minArea}
              onChange={(e) => setMinArea(e.target.value)}
              placeholder="Ex.: 40"
              className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Incorporadora
            </label>
            <select
              value={developerFilter}
              onChange={(e) => setDeveloperFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
            >
              <option value="">Todas</option>
              {developers.map((dev) => (
                <option key={dev} value={dev}>
                  {dev}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[var(--border-hairline)]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyEntryFac((v) => !v)}
              className={`px-4 py-2 text-xs font-medium rounded-full border transition-all cursor-pointer active:scale-95 ${
                onlyEntryFac
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)] shadow-sm'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-secondary)]'
              }`}
            >
              Entrada Facilitada
            </button>
            <button
              type="button"
              onClick={() => setOnlyFgts((v) => !v)}
              className={`px-4 py-2 text-xs font-medium rounded-full border transition-all cursor-pointer active:scale-95 ${
                onlyFgts
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)] shadow-sm'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-secondary)]'
              }`}
            >
              Aceita FGTS
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
            <span className="font-mono-num">
              {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-pill-secondary px-4 py-2 text-xs font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar filtros</span>
            </button>
          </div>
        </div>
      </section>
      </SpotlightSurface>

      {/* Results Grid */}
      {loadingPublic ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-96 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-5">
          {isShowingDemoLaunches && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border border-[var(--border-hairline)] bg-[var(--bg-subtle)] rounded-[var(--radius-btn)] text-xs text-[var(--text-secondary)]">
              <span>
                Exibindo 3 imóveis de demonstração · Eles desaparecem automaticamente ao cadastrar o primeiro imóvel real.
              </span>
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap cursor-pointer"
              >
                Acessar painel
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((launch, idx) => (
            <motion.div
              key={launch.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.3), ease: [0.16, 1, 0.3, 1] }}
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
        </div>
      ) : (
        <div className="p-12 text-center border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-3">
          <h2 className="font-display text-2xl font-semibold">
            {launches.length === 0
              ? 'Nenhum lançamento publicado no momento'
              : 'Nenhum lançamento corresponde aos filtros selecionados'}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-lg mx-auto">
            {launches.length === 0
              ? 'Os lançamentos cadastrados e publicados no Painel Administrativo aparecerão aqui automaticamente.'
              : 'Ajuste os critérios de localização, quartos ou faixa de valor para visualizar mais opções.'}
          </p>
          {launches.length > 0 ? (
            <button
              type="button"
              onClick={resetFilters}
              className="btn-pill-primary px-6 py-2.5 text-xs font-medium"
            >
              Mostrar todos os imóveis
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="btn-pill-primary px-6 py-2.5 text-xs font-medium"
            >
              Ir para Painel Administrativo
            </button>
          )}
        </div>
      )}
    </div>
  );
};
