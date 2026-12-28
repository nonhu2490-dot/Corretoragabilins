import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Check } from 'lucide-react';
import { BlurRevealText, ClipReveal, SpotlightSurface } from './MotionEffects';

interface McmvJourneyAndFaqProps {
  onScrollToForm: () => void;
}

const JOURNEY_STEPS = [
  {
    num: '01',
    short: 'Análise & FGTS',
    title: 'Diagnóstico real de crédito e poder de compra',
    desc: 'Avaliamos sua renda familiar — inclusive composição entre familiares ou autônomos — e o saldo do FGTS para definir o poder de compra exato antes de qualquer visita.',
    checklist: [
      'Análise de capacidade de financiamento e prazo estimado',
      'Orientação sobre documentação CLT, MEI ou autônomo',
      'Cálculo estratégico de abatimento direto com FGTS',
    ],
    image: '/src/assets/images/interior_ape_decorado_1795725924662.jpg',
    imageAlt: 'Interior de apartamento decorado com iluminação natural',
  },
  {
    num: '02',
    short: 'Seleção',
    title: 'Seleção de lançamentos compatíveis com seu momento',
    desc: 'Comparamos localização, planta, infraestrutura de condomínio e fluxo financeiro para apresentar apenas projetos alinhados ao seu orçamento.',
    checklist: [
      'Apresentação detalhada de plantas e posição solar',
      'Comparativo transparente de metragens e condições',
      'Visita guiada presencial ao apartamento decorado',
    ],
    image: '/src/assets/images/hero_mcmv_facade_1795725924468.jpg',
    imageAlt: 'Fachada arquitetônica contemporânea de lançamento residencial',
  },
  {
    num: '03',
    short: 'Entrada Flexível',
    title: 'Fluxo de entrada parcelada durante o período de obra',
    desc: 'Nos lançamentos na planta, você dilui a diferença da entrada em parcelas mensais planejadas enquanto o condomínio é construído.',
    checklist: [
      'Parcelamento direto ajustado à capacidade mensal',
      'Menos descapitalização no momento da assinatura',
      'Previsibilidade de parcelas até a entrega das chaves',
    ],
    image: '/src/assets/images/lazer_condominio_piscina_1795725925027.jpg',
    imageAlt: 'Área de lazer e piscina de condomínio residencial',
  },
  {
    num: '04',
    short: 'Banco & Chaves',
    title: 'Acompanhamento completo até a entrega das chaves',
    desc: 'Suporte individualizado em toda a jornada documental junto ao correspondente bancário, assinatura de contrato e vistoria final.',
    checklist: [
      'Conferência documental prévia para aprovação ágil',
      'Acompanhamento da assinatura do financiamento habitacional',
      'Orientação para vistoria técnica e recebimento das chaves',
    ],
    image: '/src/assets/images/office_gabilins_editorial_1798486331353.jpg',
    imageAlt: 'Sala de atendimento imobiliário de Gabriela Lins em Brasília, DF',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Posso usar o FGTS para abater a entrada do meu primeiro imóvel?',
    a: 'Sim. Desde que você atenda às regras vigentes do FGTS (como tempo mínimo de contribuição e não possuir outro imóvel residencial financiado ou na mesma cidade), o saldo pode ser utilizado diretamente para reduzir o valor da entrada ou amortizar o financiamento.',
  },
  {
    q: 'Quem trabalha como autônomo ou MEI consegue financiar um imóvel?',
    a: 'Sim. A análise de crédito considera extratos bancários, declaração de Imposto de Renda, pró-labore ou movimentação financeira conforme as diretrizes das instituições financeiras. Nossa consultoria orienta quais comprovantes organizar.',
  },
  {
    q: 'É possível somar a renda com cônjuge, namorado(a) ou familiar?',
    a: 'Sim. A composição de renda permite somar ganhos de até duas ou mais pessoas na mesma operação, ampliando a capacidade de financiamento.',
  },
  {
    q: 'Qual a vantagem de comprar um lançamento na planta?',
    a: 'Além da escolha privilegiada de andar e posição solar, o principal diferencial é o parcelamento flexível da entrada durante o cronograma de obras, permitindo planejamento gradual sem precisar do valor integral à vista.',
  },
  {
    q: 'A simulação feita no site já garante a aprovação do financiamento?',
    a: 'A simulação no site oferece uma estimativa orientativa de planejamento. A aprovação oficial depende da análise documental e cadastral realizada junto ao correspondente bancário e à instituição financeira.',
  },
];

export const McmvJourneyAndFaq: React.FC<McmvJourneyAndFaqProps> = ({
  onScrollToForm,
}) => {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const activeStep = JOURNEY_STEPS[activeStepIdx];

  return (
    <>
      {/* Interactive 4-Step Purchase Journey */}
      <section className="reveal-section border-y border-[var(--border-hairline)] bg-[var(--bg-surface)] py-14 sm:py-24 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[var(--border-hairline)] pb-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-medium text-[var(--accent-primary)]">
                Jornada de Compra Planejada
              </div>
              <BlurRevealText
                text="Do primeiro diagnóstico à entrega das chaves com clareza"
                className="font-display text-[1.9rem] sm:text-4xl font-semibold tracking-tight leading-[1.08]"
              />
            </div>

            {/* Interactive Rounded Pill Step Tabs */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 p-1.5 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-2xl sm:rounded-full max-w-full w-full sm:w-auto">
              {JOURNEY_STEPS.map((step, idx) => {
                const isActive = idx === activeStepIdx;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveStepIdx(idx)}
                    className={`relative px-3 sm:px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'text-[var(--accent-contrast)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="journey-active-tab"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 bg-[var(--accent-primary)] rounded-full"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span className="font-mono-num opacity-80">{step.num}.</span>
                      <span>{step.short}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <SpotlightSurface className="lg:col-span-6 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[var(--radius-card)] p-6 sm:p-8 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.num}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <div className="font-mono-num text-xs font-semibold text-[var(--accent-primary)]">
                      Etapa {activeStep.num} de 04
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight headline-balance">
                      {activeStep.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                      {activeStep.desc}
                    </p>
                  </div>

                  <ul className="space-y-3 pt-2 border-t border-[var(--border-hairline)]">
                    {activeStep.checklist.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
                        <Check className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              <div className="flex flex-wrap items-center gap-3 pt-8">
                <button
                  type="button"
                  onClick={onScrollToForm}
                  className="btn-pill-primary w-full sm:w-auto px-6 py-3 text-xs sm:text-sm font-medium"
                >
                  Iniciar Minha Análise
                </button>
              </div>
            </SpotlightSurface>

            <ClipReveal className="lg:col-span-6 relative min-h-[340px] sm:min-h-[420px] rounded-[var(--radius-card)] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeStep.image}
                  src={activeStep.image}
                  alt={activeStep.imageAlt}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0, scale: 1.05, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-white/90">
                <span className="font-medium">
                  {activeStep.num}. {activeStep.short}
                </span>
                <span className="font-mono-num opacity-80 text-[11px] sm:text-xs">Gabriela Lins · Brasília/DF</span>
              </div>
            </ClipReveal>
          </div>
        </div>
      </section>

      {/* Interactive MCMV FAQ Accordion */}
      <section className="reveal-section max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs font-medium text-[var(--accent-primary)]">
              Esclarecimentos Essenciais
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-tight headline-balance">
              Dúvidas frequentes sobre compra e financiamento
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Respostas diretas sobre regras de FGTS, composição de renda e planejamento na planta.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q} className="py-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="text-sm sm:text-base font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                      {item.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full border border-[var(--border-hairline)] inline-flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] border-[var(--accent-primary)] rotate-180'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] group-hover:border-[var(--accent-secondary)]'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
