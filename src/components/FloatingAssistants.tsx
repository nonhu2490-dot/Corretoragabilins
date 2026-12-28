import React, { useEffect, useRef, useState } from 'react';
import { Send, X, ArrowUpRight, Calculator, Building2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { trackAnalyticsEvent } from '../lib/firestoreService';

interface FloatingAssistantsProps {
  onNavigate: (path: string) => void;
  currentPath?: string;
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  showSocialActions?: boolean;
  quickRoute?: { label: string; path: string };
}

const OfficialInstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <rect
      x="2.5"
      y="2.5"
      width="19"
      height="19"
      rx="5.5"
      stroke="white"
      strokeWidth="2"
    />
    <circle cx="12" cy="12" r="4.3" stroke="white" strokeWidth="2" />
    <circle cx="17.4" cy="6.6" r="1.25" fill="white" />
  </svg>
);

const OfficialWhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M16 3C8.82 3 3 8.71 3 15.76c0 2.72.87 5.25 2.35 7.33L3.8 28.8l5.95-1.53A13.1 13.1 0 0 0 16 28.52c7.18 0 13-5.71 13-12.76C29 8.71 23.18 3 16 3Zm0 23.22c-2.06 0-4.05-.56-5.78-1.61l-.41-.24-3.53.91.94-3.39-.27-.43a10.42 10.42 0 0 1-1.64-5.6c0-5.82 4.8-10.55 10.69-10.55 5.89 0 10.69 4.73 10.69 10.55 0 5.83-4.8 10.56-10.69 10.56Zm5.86-7.9c-.32-.16-1.9-.93-2.2-1.03-.29-.11-.51-.16-.72.16-.21.32-.83 1.03-1.02 1.24-.19.22-.38.24-.7.08-.32-.16-1.36-.49-2.59-1.57-.96-.84-1.6-1.88-1.79-2.2-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.54.11-.21.05-.4-.03-.56-.08-.16-.72-1.72-.99-2.35-.26-.62-.53-.54-.72-.55h-.62c-.21 0-.56.08-.85.4-.3.32-1.13 1.09-1.13 2.66 0 1.56 1.15 3.08 1.31 3.29.16.21 2.27 3.43 5.5 4.8 2.04.87 2.84.94 3.86.79.62-.09 1.9-.77 2.17-1.51.27-.74.27-1.38.19-1.51-.08-.14-.29-.22-.62-.38Z"
      fill="white"
    />
  </svg>
);

export const FloatingAssistants: React.FC<FloatingAssistantsProps> = ({
  onNavigate,
  currentPath = '/',
}) => {
  const { tenantConfig, tenantId, launches } = useAppContext();
  const [chatOpen, setChatOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [leftBlocked, setLeftBlocked] = useState(false);
  const [rightBlocked, setRightBlocked] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Olá! Eu sou a Clara, assistente virtual da ${tenantConfig.commercialName}. Posso tirar dúvidas sobre compra, venda, parceria RE/MAX, FGTS ou encaminhar seu atendimento direto para o WhatsApp e Instagram da Gabriela Lins.`,
      showSocialActions: true,
    },
  ]);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const leftTriggerRef = useRef<HTMLButtonElement | null>(null);
  const rightDockRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (chatOpen) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, chatOpen]);

  useEffect(() => {
    let rafId = 0;

    const rectsOverlap = (a: DOMRect, b: DOMRect, pad = 4) =>
      a.left - pad < b.right &&
      a.right + pad > b.left &&
      a.top - pad < b.bottom &&
      a.bottom + pad > b.top;

    const isElementVisible = (el: Element): boolean => {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
        return false;
      }
      if (style.pointerEvents === 'none') return false;
      return true;
    };

    let prevLeft = false;
    let prevRight = false;

    const evaluateCollisions = () => {
      const hasModal = Boolean(
        document.querySelector('[aria-modal="true"], [data-lightbox-open="true"]'),
      );
      setModalOpen(hasModal);
      if (hasModal) {
        prevLeft = true;
        prevRight = true;
        setLeftBlocked(true);
        setRightBlocked(true);
        return;
      }

      const leftRect = leftTriggerRef.current?.getBoundingClientRect();
      const rightRect = rightDockRef.current?.getBoundingClientRect();

      if (!leftRect && !rightRect) return;

      const interactiveEls = document.querySelectorAll(
        'button, a[href], input, select, textarea, [role="button"]',
      );

      let nextLeft = false;
      let nextRight = false;
      const leftPad = prevLeft ? 10 : 4;
      const rightPad = prevRight ? 10 : 4;

      for (let i = 0; i < interactiveEls.length; i += 1) {
        const el = interactiveEls[i];
        if (el.closest('[data-floating-widget]')) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 8 || rect.height < 8) continue;
        if (
          rect.bottom < 0 ||
          rect.top > window.innerHeight ||
          rect.right < 0 ||
          rect.left > window.innerWidth
        ) {
          continue;
        }
        // Ignore oversized wrapper links spanning most of the viewport
        if (rect.width > window.innerWidth * 0.75 && rect.height > window.innerHeight * 0.4) {
          continue;
        }
        if (!isElementVisible(el)) continue;

        if (!nextLeft && leftRect && rectsOverlap(leftRect, rect, leftPad)) {
          nextLeft = true;
        }
        if (!nextRight && rightRect && rectsOverlap(rightRect, rect, rightPad)) {
          nextRight = true;
        }
        if (nextLeft && nextRight) break;
      }

      prevLeft = nextLeft;
      prevRight = nextRight;
      setLeftBlocked(nextLeft);
      setRightBlocked(nextRight);
    };

    const scheduleCheck = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(evaluateCollisions);
    };

    const mutationObserver = new MutationObserver((mutations) => {
      const relevant = mutations.some((m) => {
        const target = m.target instanceof Element ? m.target : m.target.parentElement;
        return !target || !target.closest('[data-floating-widget]');
      });
      if (relevant) scheduleCheck();
    });
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'aria-modal'],
    });

    scheduleCheck();
    const t1 = window.setTimeout(scheduleCheck, 250);
    const t2 = window.setTimeout(scheduleCheck, 800);

    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      mutationObserver.disconnect();
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, [currentPath, chatOpen]);

  const cleanWhatsapp = (tenantConfig.whatsapp || '').replace(/\D/g, '');
  const hasWhatsapp = cleanWhatsapp.length >= 10;
  const instagramUrl =
    tenantConfig.instagramUrl || 'https://www.instagram.com/gabilins.corretora/';
  const instagramHandle = tenantConfig.instagramHandle || '@gabilins.corretora';

  const openWhatsapp = (customText?: string, source = 'floating_whatsapp') => {
    if (hasWhatsapp) {
      trackAnalyticsEvent(tenantId, tenantConfig.ownerUid, 'whatsapp_click', source);
      const msg = encodeURIComponent(
        customText ||
          `Olá ${tenantConfig.brokerName}! Vim pelo site ${tenantConfig.commercialName} e gostaria de saber mais sobre os lançamentos imobiliários.`,
      );
      window.open(`https://wa.me/55${cleanWhatsapp}?text=${msg}`, '_blank', 'noopener,noreferrer');
    } else {
      setChatOpen(false);
      onNavigate('/#atendimento');
    }
  };

  const buildAssistantReply = (rawQuery: string): Omit<ChatMessage, 'id' | 'sender'> => {
    const q = rawQuery.toLowerCase();

    if (q.includes('fgts')) {
      return {
        text: 'Você pode usar o saldo do FGTS para ajudar na entrada ou amortizar o financiamento, desde que atenda às regras do programa (como 3 anos de trabalho sob regime do FGTS e não possuir outro imóvel financiado no SFH). Quer fazer uma simulação ou validar seu saldo com o corretor?',
        showSocialActions: true,
        quickRoute: { label: 'Abrir Simulador', path: '/#simulador' },
      };
    }

    if (q.includes('documento') || q.includes('precisa') || q.includes('comprovante')) {
      return {
        text: 'Para a pré-análise de crédito imobiliário, normalmente são necessários: RG e CPF, comprovante de estado civil, comprovante de residência atualizado, últimos holerites (ou movimentação/IR para autônomos) e extrato do FGTS.',
        showSocialActions: true,
        quickRoute: { label: 'Solicitar Análise', path: '/#atendimento' },
      };
    }

    if (
      q.includes('lançamento') ||
      q.includes('lancamento') ||
      q.includes('imóvel') ||
      q.includes('imovel') ||
      q.includes('apê') ||
      q.includes('ape') ||
      q.includes('preço') ||
      q.includes('preco') ||
      q.includes('valor')
    ) {
      if (launches.length > 0) {
        const previewTitles = launches
          .slice(0, 3)
          .map((l) => l.title)
          .join(', ');
        return {
          text: `Temos ${launches.length} empreendimento(s) em exibição no catálogo agora (${previewTitles}). Você pode explorar fotos, plantas e detalhes ou chamar ${tenantConfig.brokerName} diretamente nas redes sociais para receber a tabela atualizada.`,
          showSocialActions: true,
          quickRoute: { label: 'Ver Lançamentos', path: '/lancamentos' },
        };
      }
      return {
        text: `Os lançamentos selecionados por ${tenantConfig.brokerName} estão sendo atualizados no portfólio. Chame no WhatsApp ou acompanhe o Instagram ${instagramHandle} para receber em primeira mão os próximos empreendimentos disponíveis.`,
        showSocialActions: true,
        quickRoute: { label: 'Abrir Catálogo', path: '/lancamentos' },
      };
    }

    if (
      q.includes('financia') ||
      q.includes('crédito') ||
      q.includes('credito') ||
      q.includes('entrada') ||
      q.includes('simula')
    ) {
      return {
        text: 'Nos lançamentos residenciais, é possível planejar a entrada parcelada durante a obra, utilizar o saldo do FGTS (conforme regras vigentes) e financiar o saldo com bancos parceiros. Use nosso simulador ou fale diretamente com a equipe!',
        showSocialActions: true,
        quickRoute: { label: 'Simular Agora', path: '/#simulador' },
      };
    }

    if (
      q.includes('whatsapp') ||
      q.includes('instagram') ||
      q.includes('rede') ||
      q.includes('contato') ||
      q.includes('visita') ||
      q.includes('falar') ||
      q.includes('corretor') ||
      q.includes('gabi') ||
      q.includes('gabriela') ||
      q.includes('lins') ||
      q.includes('remax') ||
      q.includes('prospera') ||
      q.includes('samambaia') ||
      q.includes('brasília') ||
      q.includes('brasilia') ||
      q.includes('águas claras') ||
      q.includes('aguas claras') ||
      q.includes('taguatinga') ||
      q.includes('df') ||
      q.includes('parceria') ||
      q.includes('invest') ||
      q.includes('avalia')
    ) {
      return {
        text: `Perfeito! Estou te encaminhando para os canais oficiais de ${tenantConfig.brokerName} (CRECI ${tenantConfig.creci || '33381/DF'} · RE/MAX Prospera · Brasília/DF). Escolha abaixo se prefere atendimento rápido no WhatsApp ou visitar o Instagram ${instagramHandle}:`,
        showSocialActions: true,
      };
    }

    return {
      text: `Entendi! Para dar uma resposta completa sobre o seu caso e verificar as melhores condições com ${tenantConfig.brokerName}, clique em um dos canais oficiais abaixo ou acesse nosso Simulador:`,
      showSocialActions: true,
      quickRoute: { label: 'Simulador', path: '/#simulador' },
    };
  };

  const sendQuestion = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const reply = buildAssistantReply(trimmed);
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      ...reply,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInputText('');
  };

  const quickPrompts = [
    'Como funciona o financiamento?',
    'Posso usar meu FGTS?',
    'Quais documentos preciso?',
    'Ver lançamentos e redes',
  ];

  return (
    <>
      {/* LEFT SIDE: Compact Humanized Virtual Assistant ("Clara") */}
      <div
        data-floating-widget="left"
        className={`fixed bottom-3 left-2.5 sm:bottom-5 sm:left-4 z-40 flex flex-col items-start gap-2.5 transition-all duration-200 ${
          modalOpen ? 'opacity-0 pointer-events-none' : ''
        }`}
      >
        {chatOpen && (
          <div
            role="dialog"
            aria-label="Atendimento rápido com a assistente virtual Clara"
            className="w-[min(calc(100vw-1.5rem),365px)] max-h-[min(78vh,540px)] rounded-[var(--radius-card)] liquid-glass-light text-[var(--text-primary)] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/assistente-clara.jpg"
                  alt="Clara — Assistente Virtual"
                  className="w-10 h-10 rounded-full object-cover object-top border border-[var(--accent-primary)] shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">Clara · Assistente Virtual</div>
                  <div className="text-xs text-[var(--text-secondary)] truncate">
                    {tenantConfig.commercialName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Fechar assistente virtual"
                className="p-1.5 rounded-[var(--radius-btn)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="p-4 space-y-3 max-h-[320px] overflow-y-auto text-xs sm:text-sm leading-relaxed">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] px-3.5 py-2.5 rounded-[var(--radius-card)] ${
                      msg.sender === 'user'
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                        : 'bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[var(--text-primary)]'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.sender === 'assistant' && (msg.showSocialActions || msg.quickRoute) && (
                      <div className="mt-2.5 pt-2.5 border-t border-[var(--border-hairline)] flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openWhatsapp(
                              `Olá ${tenantConfig.brokerName}! A Clara me encaminhou do site ${tenantConfig.commercialName}.`,
                              'assistant_whatsapp',
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full bg-[#25D366] text-white hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-sm"
                        >
                          <OfficialWhatsAppIcon className="w-3.5 h-3.5" />
                          <span>{hasWhatsapp ? 'WhatsApp Oficial' : 'Solicitar Contato'}</span>
                        </button>

                        <a
                          href={instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full text-white hover:opacity-90 active:scale-95 transition-all shadow-sm"
                          style={{
                            background:
                              'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                          }}
                        >
                          <OfficialInstagramIcon className="w-3.5 h-3.5" />
                          <span>{instagramHandle}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>

                        {msg.quickRoute && (
                          <button
                            type="button"
                            onClick={() => {
                              setChatOpen(false);
                              onNavigate(msg.quickRoute!.path);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] active:scale-95 transition-all cursor-pointer"
                          >
                            {msg.quickRoute.path.includes('simulador') ? (
                              <Calculator className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                            ) : (
                              <Building2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                            )}
                            <span>{msg.quickRoute.label}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={listEndRef} />
            </div>

            {/* Quick question pills */}
            <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 flex flex-wrap gap-1.5">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendQuestion(prompt)}
                  className="px-3 py-1.5 text-[11px] font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-secondary)] rounded-full active:scale-95 transition-all cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(inputText);
              }}
              className="p-3 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Pergunte sobre financiamento, FGTS..."
                aria-label="Digite sua dúvida para a assistente virtual"
                className="flex-1 px-4 py-2 text-xs sm:text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-full focus:outline-none focus:border-[var(--accent-secondary)]"
              />
              <button
                type="submit"
                aria-label="Enviar mensagem"
                className="btn-pill-primary w-10 h-10 p-0 shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* Compact trigger button with Clara's humanized photo and name */}
        <button
          ref={leftTriggerRef}
          type="button"
          onClick={() => setChatOpen((prev) => !prev)}
          aria-expanded={chatOpen}
          aria-label="Abrir assistente virtual Clara"
          title="Clara · Assistente Virtual"
          className={`group flex flex-col items-center gap-1 rounded-2xl p-1 transition-all duration-200 cursor-pointer ${
            !chatOpen && leftBlocked
              ? 'opacity-20 scale-90 pointer-events-none'
              : 'opacity-100 scale-100 hover:scale-105'
          }`}
        >
          <span className="relative block rounded-full p-0.5 bg-[var(--bg-surface)]/95 shadow-lg border border-[var(--border-hairline)] group-hover:border-[var(--accent-primary)] transition-colors">
            <img
              src="/assistente-clara.jpg"
              alt="Clara — Assistente Virtual"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover object-top block"
            />
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[var(--bg-surface)]/95 backdrop-blur-sm border border-[var(--border-hairline)] shadow text-[10px] font-semibold leading-none text-[var(--text-primary)]">
            Clara
          </span>
        </button>
      </div>

      {/* RIGHT SIDE: Compact Official Floating Instagram & WhatsApp Buttons */}
      <div
        ref={rightDockRef}
        data-floating-widget="right"
        className={`fixed bottom-3 right-2.5 sm:bottom-5 sm:right-4 z-40 flex flex-col items-end gap-2 transition-all duration-200 ${
          modalOpen || rightBlocked
            ? modalOpen
              ? 'opacity-0 pointer-events-none'
              : 'opacity-20 scale-90 pointer-events-none'
            : 'opacity-100 scale-100'
        }`}
      >
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Instagram oficial ${instagramHandle}`}
          title={`Instagram ${instagramHandle}`}
          className="group flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full text-white shadow-lg transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-500"
          style={{
            background:
              'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
          }}
        >
          <OfficialInstagramIcon className="w-5 h-5" />
        </a>

        <button
          type="button"
          onClick={() => openWhatsapp(undefined, 'floating_whatsapp_fab')}
          aria-label={hasWhatsapp ? 'Atendimento oficial no WhatsApp' : 'Solicitar atendimento'}
          title={hasWhatsapp ? 'Conversar no WhatsApp' : 'Solicitar atendimento'}
          className="group flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 cursor-pointer"
        >
          <OfficialWhatsAppIcon className="w-6 h-6" />
        </button>
      </div>
    </>
  );
};
