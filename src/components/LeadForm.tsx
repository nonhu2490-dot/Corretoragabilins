import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { submitPublicLead } from '../lib/firestoreService';
import type { InterestType } from '../types/domain';

interface LeadFormProps {
  launchId?: string;
  launchTitle?: string;
  landingPageId?: string;
  defaultInterestType?: InterestType;
  defaultIncome?: string;
  defaultFgts?: string;
  defaultMessage?: string;
  ctaLabel?: string;
  sourcePath?: string;
}

export const LeadForm: React.FC<LeadFormProps> = ({
  launchId,
  launchTitle,
  landingPageId,
  defaultInterestType = 'simulacao_mcmv',
  defaultIncome = '',
  defaultFgts = '',
  defaultMessage = '',
  ctaLabel = 'Enviar solicitação',
  sourcePath,
}) => {
  const { tenantId, tenantConfig, isTenantPersisted } = useAppContext();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState(defaultIncome);
  const [fgtsAmount, setFgtsAmount] = useState(defaultFgts);
  const [interestType, setInterestType] = useState<InterestType>(defaultInterestType);
  const [message, setMessage] = useState(defaultMessage);
  const [lgpdConsent, setLgpdConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (name.trim().length < 2) {
      setErrorMsg('Informe seu nome completo.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 8) {
      setErrorMsg('Informe um telefone ou WhatsApp válido com DDD.');
      return;
    }
    if (!lgpdConsent) {
      setErrorMsg('É necessário concordar com o aviso de privacidade (LGPD).');
      return;
    }
    if (!isTenantPersisted || !tenantConfig.ownerUid) {
      setErrorMsg(
        'O atendimento direto pelo formulário ficará disponível após a ativação inicial no Painel Administrativo.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const incomeNum = monthlyIncome ? Number(monthlyIncome.replace(/[^\d.]/g, '')) : undefined;
      const fgtsNum = fgtsAmount ? Number(fgtsAmount.replace(/[^\d.]/g, '')) : undefined;

      await submitPublicLead(tenantId, tenantConfig.ownerUid, {
        launchId,
        launchTitle,
        landingPageId,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        monthlyIncome: incomeNum,
        fgtsAmount: fgtsNum,
        interestType,
        message: message.trim(),
        lgpdConsent: true,
        sourcePath: sourcePath || window.location.pathname,
      });
      setSubmitted(true);
    } catch {
      setErrorMsg('Não foi possível enviar no momento. Tente novamente em instantes.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-3">
        <div className="flex items-center gap-2 text-[var(--accent-primary)] font-medium">
          <CheckCircle2 className="w-5 h-5" />
          <span>Solicitação registrada com sucesso</span>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          Recebemos seus dados para simulação e atendimento consultivo. Em breve entraremos em contato.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setMessage('');
          }}
          className="btn-pill-secondary px-4 py-2 text-xs font-medium"
        >
          Enviar outra mensagem
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Nome completo *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            WhatsApp / Telefone *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(00) 90000-0000"
            className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            E-mail
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seuemail@exemplo.com"
            className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Objetivo do contato
          </label>
          <select
            value={interestType}
            onChange={(e) => setInterestType(e.target.value as InterestType)}
            className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
          >
            <option value="simulacao_mcmv">Simulação de financiamento</option>
            <option value="agendar_visita">Agendar visita ao decorado / stand</option>
            <option value="informacoes">Receber tabela e plantas</option>
            <option value="oferta_lp">Condição de lançamento</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Renda familiar aproximada (R$)
          </label>
          <input
            type="number"
            min={0}
            value={monthlyIncome}
            onChange={(e) => setMonthlyIncome(e.target.value)}
            placeholder="Ex.: 4500"
            className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Saldo FGTS aproximado (R$)
          </label>
          <input
            type="number"
            min={0}
            value={fgtsAmount}
            onChange={(e) => setFgtsAmount(e.target.value)}
            placeholder="Opcional"
            className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
          Observações
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Região de preferência, prazo ou dúvidas sobre entrada parcelada..."
          className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer">
        <input
          type="checkbox"
          checked={lgpdConsent}
          onChange={(e) => setLgpdConsent(e.target.checked)}
          className="mt-0.5 accent-[var(--accent-primary)]"
        />
        <span>
          Concordo com o uso dos meus dados exclusivamente para atendimento imobiliário e simulação habitacional (LGPD).
        </span>
      </label>

      {errorMsg && (
        <div className="p-3 text-xs bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 rounded-[var(--radius-btn)]">
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-pill-primary w-full py-3.5 px-6 text-sm font-medium disabled:opacity-50"
      >
        {submitting ? 'Enviando...' : ctaLabel}
      </button>
    </form>
  );
};
