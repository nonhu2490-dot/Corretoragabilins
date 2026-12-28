import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Info } from 'lucide-react';
import { AnimatedCounter, SpotlightSurface } from './MotionEffects';
import { formatCurrencyBRL } from '../types/domain';

interface McmvSimulatorStudioProps {
  whatsapp?: string;
  commercialName: string;
  onApplyToLeadForm: (income: string, fgts: string, note: string) => void;
  onTrackWhatsapp?: () => void;
}

interface McmvEstimate {
  bracketLabel: string;
  bracketDesc: string;
  maxMonthlyInstallment: number;
  downPaymentReference: number;
  remainingInstallmentsTotal: number;
  monthlyConstructionInstallment: number;
  estimatedFinancing: number;
  fgtsRatio: number;
  constructionRatio: number;
  financingRatio: number;
}

function calculateEstimate(
  income: number,
  fgts: number,
  propertyValue: number,
  months: number,
): McmvEstimate {
  const safeIncome = Math.max(0, income);
  const safeFgts = Math.max(0, fgts);
  const safeProperty = Math.max(120000, propertyValue);
  const safeMonths = Math.max(1, months);

  let bracketLabel = 'Informe a renda familiar';
  let bracketDesc =
    'Ajuste os controles para estimar sua faixa de enquadramento e planejamento de entrada.';

  if (safeIncome > 0 && safeIncome <= 3500) {
    bracketLabel = 'Planejamento Inicial';
    bracketDesc =
      'Estimativa de entrada parcelada durante a obra com possibilidade de composição de renda e uso do FGTS.';
  } else if (safeIncome <= 6000) {
    bracketLabel = 'Planejamento Intermediário';
    bracketDesc =
      'Combinação equilibrada entre entrada diluída na obra, FGTS e financiamento habitacional.';
  } else if (safeIncome <= 10000) {
    bracketLabel = 'Financiamento Residencial';
    bracketDesc =
      'Boa capacidade de crédito para lançamentos de médio porte com fluxo de entrada flexível.';
  } else if (safeIncome > 10000) {
    bracketLabel = 'Financiamento Personalizado';
    bracketDesc =
      'Condições sob medida para empreendimentos de alto valor com opção de uso do FGTS.';
  }

  // Orientative 30% income commitment cap & 20% entry reference
  const maxMonthlyInstallment = Math.round(safeIncome * 0.3);
  const downPaymentReference = Math.round(safeProperty * 0.2);
  const remainingInstallmentsTotal = Math.max(0, downPaymentReference - safeFgts);
  const monthlyConstructionInstallment = Math.round(remainingInstallmentsTotal / safeMonths);
  const estimatedFinancing = Math.max(0, safeProperty - Math.max(downPaymentReference, safeFgts));

  const fgtsUsed = Math.min(safeProperty, safeFgts);
  const fgtsRatio = Math.round((fgtsUsed / safeProperty) * 100);
  const constructionRatio = Math.round((remainingInstallmentsTotal / safeProperty) * 100);
  const financingRatio = Math.max(0, 100 - fgtsRatio - constructionRatio);

  return {
    bracketLabel,
    bracketDesc,
    maxMonthlyInstallment,
    downPaymentReference,
    remainingInstallmentsTotal,
    monthlyConstructionInstallment,
    estimatedFinancing,
    fgtsRatio,
    constructionRatio,
    financingRatio,
  };
};

export const McmvSimulatorStudio: React.FC<McmvSimulatorStudioProps> = ({
  whatsapp,
  commercialName,
  onApplyToLeadForm,
  onTrackWhatsapp,
}) => {
  const [income, setIncome] = useState(4400);
  const [fgts, setFgts] = useState(18000);
  const [propertyValue, setPropertyValue] = useState(260000);
  const [constructionMonths, setConstructionMonths] = useState(30);

  const estimate = useMemo(
    () => calculateEstimate(income, fgts, propertyValue, constructionMonths),
    [income, fgts, propertyValue, constructionMonths],
  );

  const cleanWa = (whatsapp || '').replace(/\D/g, '');
  const hasWa = cleanWa.length >= 10;

  const summaryNote = `Simulação orientativa: Renda ${formatCurrencyBRL(income)}, FGTS ${formatCurrencyBRL(
    fgts,
  )}, Imóvel alvo ${formatCurrencyBRL(propertyValue)} em ${constructionMonths} meses (${estimate.bracketLabel}).`;

  return (
    <section
      id="simulador"
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] py-14 sm:py-20 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-medium text-[var(--accent-primary)] inline-flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5" />
              <span>Planejamento Financeiro Imobiliário</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight headline-balance">
              Simule sua entrada e financiamento
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md">
            Combine renda familiar, saldo do FGTS e prazo de obra para visualizar seu planejamento antes da análise bancária.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Sliders Panel */}
          <SpotlightSurface className="lg:col-span-7 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[var(--radius-card)] p-5 sm:p-8 min-w-0">
            <div className="space-y-6">
              {/* Income */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label htmlFor="sim-income-range" className="text-sm font-medium text-[var(--text-primary)]">
                    Renda familiar bruta mensal
                  </label>
                  <span className="font-mono-num text-base font-semibold text-[var(--accent-primary)]">
                    {formatCurrencyBRL(income)}
                  </span>
                </div>
                <input
                  id="sim-income-range"
                  type="range"
                  min={1800}
                  max={14000}
                  step={100}
                  value={income}
                  onChange={(e) => setIncome(Number(e.target.value))}
                  className="range-editorial w-full cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono-num text-[var(--text-secondary)]">
                  <span>R$ 1.800</span>
                  <span>R$ 8.000</span>
                  <span>R$ 14.000</span>
                </div>
              </div>

              {/* FGTS */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label htmlFor="sim-fgts-range" className="text-sm font-medium text-[var(--text-primary)]">
                    Saldo disponível de FGTS
                  </label>
                  <span className="font-mono-num text-base font-semibold text-[var(--accent-primary)]">
                    {formatCurrencyBRL(fgts)}
                  </span>
                </div>
                <input
                  id="sim-fgts-range"
                  type="range"
                  min={0}
                  max={100000}
                  step={1000}
                  value={fgts}
                  onChange={(e) => setFgts(Number(e.target.value))}
                  className="range-editorial w-full cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono-num text-[var(--text-secondary)]">
                  <span>R$ 0</span>
                  <span>R$ 50.000</span>
                  <span>R$ 100.000</span>
                </div>
              </div>

              {/* Property Value */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label htmlFor="sim-prop-range" className="text-sm font-medium text-[var(--text-primary)]">
                    Valor de referência do lançamento
                  </label>
                  <span className="font-mono-num text-base font-semibold text-[var(--accent-primary)]">
                    {formatCurrencyBRL(propertyValue)}
                  </span>
                </div>
                <input
                  id="sim-prop-range"
                  type="range"
                  min={160000}
                  max={500000}
                  step={5000}
                  value={propertyValue}
                  onChange={(e) => setPropertyValue(Number(e.target.value))}
                  className="range-editorial w-full cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono-num text-[var(--text-secondary)]">
                  <span>R$ 160 mil</span>
                  <span>R$ 330 mil</span>
                  <span>R$ 500 mil</span>
                </div>
              </div>

              {/* Construction term */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label htmlFor="sim-months-range" className="text-sm font-medium text-[var(--text-primary)]">
                    Prazo para parcelamento da entrada na obra
                  </label>
                  <span className="font-mono-num text-base font-semibold text-[var(--accent-primary)]">
                    {constructionMonths} meses
                  </span>
                </div>
                <input
                  id="sim-months-range"
                  type="range"
                  min={12}
                  max={48}
                  step={6}
                  value={constructionMonths}
                  onChange={(e) => setConstructionMonths(Number(e.target.value))}
                  className="range-editorial w-full cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono-num text-[var(--text-secondary)]">
                  <span>12 meses</span>
                  <span>30 meses</span>
                  <span>48 meses</span>
                </div>
              </div>
            </div>
          </SpotlightSurface>

          {/* Calculated Readout Panel */}
          <SpotlightSurface className="lg:col-span-5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[var(--radius-card)] p-5 sm:p-8 flex flex-col justify-between min-w-0">
            <div className="space-y-6">
              <div className="space-y-1.5 pb-4 border-b border-[var(--border-hairline)]">
                <div className="text-xs font-medium text-[var(--text-secondary)]">
                  Perfil Estimado
                </div>
                <div className="font-display text-2xl font-semibold text-[var(--accent-primary)]">
                  {estimate.bracketLabel}
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {estimate.bracketDesc}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-3.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]">
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    Parcela na obra (estimada)
                  </div>
                  <div className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] mt-1">
                    <AnimatedCounter
                      value={estimate.monthlyConstructionInstallment}
                      formatter={(v) => formatCurrencyBRL(Math.round(v))}
                    />
                    <span className="text-xs font-normal text-[var(--text-secondary)]">/mês</span>
                  </div>
                </div>

                <div className="p-3.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]">
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    Capacidade máx. financiamento
                  </div>
                  <div className="text-lg sm:text-xl font-semibold text-[var(--text-primary)] mt-1">
                    <AnimatedCounter
                      value={estimate.maxMonthlyInstallment}
                      formatter={(v) => formatCurrencyBRL(Math.round(v))}
                    />
                    <span className="text-xs font-normal text-[var(--text-secondary)]">/mês</span>
                  </div>
                </div>
              </div>

              {/* Payment Composition Bar */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs text-[var(--text-secondary)]">
                  <span>Composição estimada do imóvel</span>
                  <span className="font-mono-num">
                    Financiamento: {formatCurrencyBRL(estimate.estimatedFinancing)}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full overflow-hidden bg-[var(--bg-subtle)] flex">
                  {estimate.fgtsRatio > 0 && (
                    <div
                      style={{ width: `${estimate.fgtsRatio}%` }}
                      className="bg-[var(--accent-secondary)] transition-all duration-300"
                      title={`FGTS (${estimate.fgtsRatio}%)`}
                    />
                  )}
                  {estimate.constructionRatio > 0 && (
                    <div
                      style={{ width: `${estimate.constructionRatio}%` }}
                      className="bg-[var(--accent-primary)] transition-all duration-300"
                      title={`Entrada parcelada (${estimate.constructionRatio}%)`}
                    />
                  )}
                  <div
                    style={{ width: `${estimate.financingRatio}%` }}
                    className="bg-[var(--text-primary)]/20 transition-all duration-300"
                    title={`Financiamento (${estimate.financingRatio}%)`}
                  />
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--text-secondary)] font-mono-num">
                  <span>FGTS: {estimate.fgtsRatio}%</span>
                  <span>Entrada na obra: {estimate.constructionRatio}%</span>
                  <span>Financiamento: {estimate.financingRatio}%</span>
                </div>
              </div>

              <div className="flex items-start gap-2 text-[11px] text-[var(--text-secondary)] leading-relaxed">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Valores referenciais sujeitos à análise de crédito bancária e tabela vigente da construtora.
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-6">
              <button
                type="button"
                onClick={() => onApplyToLeadForm(String(income), String(fgts), summaryNote)}
                className="btn-pill-primary w-full sm:w-auto sm:flex-1 py-3 px-5 text-xs sm:text-sm font-medium group"
              >
                <span>Receber Opções Compatíveis</span>
                <span className="btn-arrow-disc shrink-0">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>

              {hasWa && (
                <a
                  href={`https://wa.me/55${cleanWa}?text=${encodeURIComponent(
                    `Olá! Fiz uma simulação no site ${commercialName}: ${summaryNote}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onTrackWhatsapp}
                  className="btn-pill-secondary w-full sm:w-auto py-3 px-5 text-xs sm:text-sm font-medium"
                >
                  Enviar no WhatsApp
                </a>
              )}
            </div>
          </SpotlightSurface>
        </div>
      </div>
    </section>
  );
};
