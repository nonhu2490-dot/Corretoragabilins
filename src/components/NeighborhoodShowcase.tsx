import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { BlurRevealText, MagneticButton } from './MotionEffects';

interface NeighborhoodShowcaseProps {
  onNavigateRegion: (regionQuery: string) => void;
}

const REGIONS = [
  {
    id: 'samambaia-sul',
    label: 'Samambaia Sul',
    subtitle: 'Foco Principal · Brasília/DF',
    headline: 'Crescimento urbano, mobilidade pelo metrô e ótimo custo por m²',
    desc: 'Região de atuação direta de Gabriela Lins na RE/MAX Prospera. Combina novos empreendimentos, condomínios completos e liquidez crescente para moradia ou investimento.',
    highlights: [
      'Acesso prático ao metrô e às principais vias do DF',
      'Lançamentos e imóveis prontos com forte procura familiar',
      'Atendimento próximo com captação fresquinha e avaliação local',
    ],
    image: '/src/assets/images/demo_aurora_facade_1798308055655.jpg',
    imageAlt: 'Arquitetura contemporânea de apartamento em Samambaia Sul, Brasília',
    query: 'Samambaia',
    focus: 'Moradia & Novos',
  },
  {
    id: 'aguas-claras',
    label: 'Águas Claras',
    subtitle: 'Região Administrativa · DF',
    headline: 'Condomínios clube, parques arborizados e alta liquidez',
    desc: 'Endereço vertical consolidado no Distrito Federal para quem valoriza lazer completo, segurança 24h, estações de metrô e facilidade de locação.',
    highlights: [
      'Proximidade do Parque Ecológico e rede de serviços completa',
      'Excelente procura para compra, revenda e locação residencial',
      'Plantas versáteis de 1, 2 e 3 quartos com varanda',
    ],
    image: '/src/assets/images/demo_botanico_living_1798308055847.jpg',
    imageAlt: 'Living integrado com varanda arborizada em Águas Claras, DF',
    query: 'Águas Claras',
    focus: 'Condomínio Clube',
  },
  {
    id: 'taguatinga',
    label: 'Taguatinga',
    subtitle: 'Polo Comercial & Residencial · DF',
    headline: 'Infraestrutura completa, tradição e fácil conexão com todo o DF',
    desc: 'Um dos polos mais consolidados de Brasília, reunindo casas em condomínio, apartamentos amplos, hospitais, escolas e forte comércio local.',
    highlights: [
      'Forte demanda própria e valorização contínua dos bairros centrais',
      'Opções de casas, apartamentos prontos e novos empreendimentos',
      'Acesso rápido ao Eixo Monumental, Pistão e EPTG',
    ],
    image: '/src/assets/images/demo_solaris_house_1798308058894.jpg',
    imageAlt: 'Residência contemporânea com jardim e piscina em condomínio no DF',
    query: 'Taguatinga',
    focus: 'Casas & Famílias',
  },
  {
    id: 'plano-piloto',
    label: 'Plano Piloto',
    subtitle: 'Asa Sul · Asa Norte · Sudoeste · DF',
    headline: 'Urbanismo icônico, preservação patrimonial e rede RE/MAX DF',
    desc: 'Por meio da parceria na venda RE/MAX Prospera, conectamos seu objetivo a mais profissionais trabalhando juntos em todo o Distrito Federal.',
    highlights: [
      'Segurança documental e condução tranquila até a escritura',
      'Alcance ampliado com a rede RE/MAX Distrito Federal',
      'Suporte dedicado para compra, venda e mudança de padrão',
    ],
    image: '/src/assets/images/office_gabilins_editorial_1798486331353.jpg',
    imageAlt: 'Ambiente editorial sofisticado em Brasília, Distrito Federal',
    query: 'Brasília',
    focus: 'Parceria RE/MAX',
  },
];

export const NeighborhoodShowcase: React.FC<NeighborhoodShowcaseProps> = ({
  onNavigateRegion,
}) => {
  const [activeId, setActiveId] = useState(REGIONS[0].id);
  const current = REGIONS.find((r) => r.id === activeId) || REGIONS[0];

  return (
    <section className="editorial-grain relative bg-[var(--bg-obsidian)] text-[#faf9f6] py-20 sm:py-28 overflow-hidden">
      {/* Ambient subtle theme-driven horizon radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-10%] w-[520px] h-[520px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, var(--obsidian-glow) 0%, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 left-[-12%] w-[480px] h-[480px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, var(--obsidian-glow-secondary) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-white/12 pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-medium tracking-[0.08em] text-[var(--accent-gold-soft)]">
              Mapa de Atuação Especializada
            </div>
            <BlurRevealText
              text="Regiões onde o endereço define liquidez e valorização"
              className="font-display text-[1.95rem] sm:text-5xl font-semibold tracking-tight leading-[1.08]"
            />
          </div>

          {/* Interactive Rounded Pill Selector */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 p-1.5 rounded-2xl sm:rounded-full liquid-glass-dark max-w-full w-full sm:w-auto">
            {REGIONS.map((region) => {
              const active = region.id === activeId;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setActiveId(region.id)}
                  className={`relative px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                    active ? 'text-[var(--bg-obsidian)]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="region-pill-active"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      style={{
                        background:
                          'linear-gradient(90deg, #fbfaf7 0%, var(--region-pill-to) 100%)',
                      }}
                      className="absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10">{region.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Editorial Copy Panel */}
          <div className="lg:col-span-5 space-y-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="text-xs text-[var(--accent-gold-soft)] flex flex-wrap items-center gap-2">
                  <span>{current.subtitle}</span>
                  <span aria-hidden="true">·</span>
                  <span>{current.focus}</span>
                </div>

                <h3 className="font-display text-[1.6rem] sm:text-4xl font-semibold italic leading-[1.12] text-white headline-balance">
                  {current.headline}
                </h3>

                <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                  {current.desc}
                </p>

                <ul className="space-y-3 pt-2 border-t border-white/12">
                  {current.highlights.map((item, idx) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-white/85"
                    >
                      <span className="font-mono-num text-[11px] text-[var(--accent-gold-soft)] pt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2">
                  <MagneticButton className="w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => onNavigateRegion(current.query)}
                      className="btn-pill-glass w-full sm:w-auto px-6 py-3 text-xs sm:text-sm font-medium group"
                    >
                      <span>Ver imóveis em {current.label}</span>
                      <span className="btn-arrow-disc shrink-0">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  </MagneticButton>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Cinematic Full-Frame Architectural Photograph */}
          <div className="lg:col-span-7 relative aspect-[16/10] rounded-[1.5rem] overflow-hidden border border-white/12 bg-black/40 shadow-[0_32px_90px_-34px_rgba(0,0,0,0.85)]">
            <AnimatePresence mode="wait">
              <motion.img
                key={current.image}
                src={current.image}
                alt={current.imageAlt}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 1.06, filter: 'blur(6px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 flex flex-wrap items-center justify-between gap-2 text-xs text-white/90">
              <span className="font-display italic text-base sm:text-lg">{current.label}</span>
              <span className="font-mono-num opacity-80 text-[11px] sm:text-xs">{current.subtitle}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
