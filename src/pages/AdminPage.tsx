import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Sparkles,
  FileText,
  Users,
  MessageSquareQuote,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Copy,
  ExternalLink,
  Upload,
  Eye,
  Download,
  Mail,
  Lock,
  EyeOff,
  RefreshCw,
  Check,
  Palette,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import {
  fetchAdminLaunches,
  createLaunch,
  updateLaunch,
  removeLaunch,
  fetchAdminLandingPages,
  createLandingPage,
  updateLandingPage,
  removeLandingPage,
  subscribeAdminLeads,
  updateLeadStatus,
  removeLead,
  fetchAdminTestimonials,
  createTestimonial,
  removeTestimonial,
  fetchAdminAnalytics,
  saveTenantConfig,
} from '../lib/firestoreService';
import {
  uploadMediaFile,
  analyzeLaunchPhotosWithAI,
  generateLandingCopyWithAI,
} from '../lib/apiService';
import {
  THEME_PRESETS,
  SELECTABLE_THEME_IDS,
  applyTenantTheme,
} from '../lib/themes';
import { updatePageSeo } from '../lib/seo';
import { BrandLogo } from '../components/BrandLogo';
import {
  type Launch,
  type LandingPage,
  type Lead,
  type Testimonial,
  type AnalyticsEvent,
  type TenantConfig,
  type LaunchStatus,
  type LaunchCategory,
  type LeadStatus,
  type MediaItem,
  type TourScene,
  type ThemePresetId,
  LAUNCH_STATUS_LABELS,
  LEAD_STATUS_LABELS,
  slugify,
  formatCurrencyBRL,
} from '../types/domain';

interface AdminPageProps {
  onNavigate: (path: string) => void;
}

type AdminTab =
  | 'dashboard'
  | 'launches'
  | 'landing_pages'
  | 'leads'
  | 'testimonials'
  | 'settings';

const EMPTY_LAUNCH: Partial<Launch> = {
  title: '',
  slug: '',
  code: '',
  developer: '',
  status: 'lancamento',
  category: 'apartamento',
  priceMin: undefined,
  priceMax: undefined,
  priceLabel: '',
  mcmvEligible: false,
  fgtsAccepted: true,
  entryFacilitated: true,
  deliveryForecast: '',
  city: '',
  neighborhood: '',
  address: '',
  showMap: false,
  areaMin: undefined,
  areaMax: undefined,
  bedrooms: 2,
  suites: 0,
  bathrooms: 1,
  parkingSpots: 1,
  description: '',
  commercialCopy: '',
  mcmvConditions: '',
  differentials: [],
  mediaGallery: [],
  floorPlans: [],
  videoUrl: '',
  tourScript: [],
  seoTitle: '',
  seoDescription: '',
  published: true,
  featured: true,
};

export const AdminPage: React.FC<AdminPageProps> = ({
  onNavigate,
}) => {
  const {
    tenantId,
    tenantConfig,
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signInWithEmail,
    reloadAuthUser,
    logout,
    refreshPublicData,
    setTenantConfigLocal,
    setHasAnyRealLaunch,
  } = useAppContext();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginErrorCode, setLoginErrorCode] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [reloadingVerification, setReloadingVerification] = useState(false);

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [launches, setLaunches] = useState<Launch[]>([]);
  const [landingPages, setLandingPages] = useState<LandingPage[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsEvent[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  // Launch Editor State
  const [editingLaunchId, setEditingLaunchId] = useState<string | null>(null);
  const [launchDraft, setLaunchDraft] = useState<Partial<Launch>>(EMPTY_LAUNCH);
  const [differentialsInput, setDifferentialsInput] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [analyzingAI, setAnalyzingAI] = useState(false);
  const [savingLaunch, setSavingLaunch] = useState(false);

  // Landing Page Generator State
  const [selectedLaunchForLp, setSelectedLaunchForLp] = useState('');
  const [lpDraft, setLpDraft] = useState<Partial<LandingPage>>({
    title: '',
    slug: '',
    headline: '',
    subheadline: '',
    ctaText: 'Simular Minha Entrada',
    highlights: [],
    seoTitle: '',
    seoDescription: '',
    published: true,
  });
  const [lpHighlightsInput, setLpHighlightsInput] = useState('');
  const [editingLpId, setEditingLpId] = useState<string | null>(null);
  const [generatingLpAI, setGeneratingLpAI] = useState(false);

  // Leads Filter State
  const [leadFilterStatus, setLeadFilterStatus] = useState<string>('all');
  const [leadSearch, setLeadSearch] = useState('');

  // Testimonials State
  const [newTestiName, setNewTestiName] = useState('');
  const [newTestiContext, setNewTestiContext] = useState('');
  const [newTestiQuote, setNewTestiQuote] = useState('');

  // Settings State
  const [settingsDraft, setSettingsDraft] = useState<TenantConfig>(tenantConfig);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);

  useEffect(() => {
    updatePageSeo({
      title: `Painel Administrativo — ${tenantConfig.commercialName}`,
      description: 'Gestão de lançamentos imobiliários, landing pages, leads e identidade visual.',
    });
  }, [tenantConfig.commercialName]);

  useEffect(() => {
    setSettingsDraft(tenantConfig);
  }, [tenantConfig]);

  const loadAdminData = async () => {
    if (!isAdmin) return;
    try {
      const [lRes, lpRes, tRes, aRes] = await Promise.allSettled([
        fetchAdminLaunches(tenantId),
        fetchAdminLandingPages(tenantId),
        fetchAdminTestimonials(tenantId),
        fetchAdminAnalytics(tenantId),
      ]);
      const lList = lRes.status === 'fulfilled' ? lRes.value : [];
      const lpList = lpRes.status === 'fulfilled' ? lpRes.value : [];
      const tList = tRes.status === 'fulfilled' ? tRes.value : [];
      const aList = aRes.status === 'fulfilled' ? aRes.value : [];

      setLaunches(lList);
      setHasAnyRealLaunch(lList.length > 0);
      setLandingPages(lpList);
      setTestimonials(tList);
      setAnalytics(aList);
      if (lList.length > 0 && !selectedLaunchForLp) {
        setSelectedLaunchForLp(lList[0].id);
      }
      const hadError = [lRes, lpRes, tRes, aRes].some((r) => r.status === 'rejected');
      if (hadError) {
        setStatusMessage({
          type: 'err',
          text: 'Alguns dados ainda não puderam ser carregados. Tente atualizar a página em instantes.',
        });
      }
    } catch {
      setStatusMessage({
        type: 'err',
        text: 'Erro ao carregar dados do painel. Tente novamente em instantes.',
      });
    }
  };

  useEffect(() => {
    if (!isAdmin) return;
    loadAdminData();
    const unsubLeads = subscribeAdminLeads(
      tenantId,
      (items) => {
        setLeads(items);
      },
      () => {
        setLeads([]);
      },
    );
    return () => unsubLeads();
  }, [isAdmin, tenantId]);

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusMessage({ type, text });
    window.setTimeout(() => setStatusMessage(null), 5000);
  };

  // --- Launch Editor Handlers ---
  const handleSelectEditLaunch = (launch: Launch) => {
    setEditingLaunchId(launch.id);
    setLaunchDraft(launch);
    setDifferentialsInput((launch.differentials || []).join('\n'));
    setTab('launches');
  };

  const handleResetLaunchEditor = () => {
    setEditingLaunchId(null);
    setLaunchDraft(EMPTY_LAUNCH);
    setDifferentialsInput('');
  };

  const handleUploadLaunchFiles = async (
    files: FileList | null,
    target: 'mediaGallery' | 'floorPlans' | 'videoUrl',
  ) => {
    if (!files || files.length === 0) return;
    setUploadingMedia(true);
    try {
      if (target === 'videoUrl') {
        const res = await uploadMediaFile(files[0]);
        setLaunchDraft((prev) => ({ ...prev, videoUrl: res.url }));
        notify('ok', `Vídeo enviado (${res.provider}).`);
      } else {
        const uploaded: MediaItem[] = [];
        for (const file of Array.from(files)) {
          const res = await uploadMediaFile(file);
          uploaded.push({
            url: res.url,
            roomLabel: target === 'floorPlans' ? 'Planta Baixa' : '',
            caption: '',
            isFloorPlan: target === 'floorPlans',
          });
        }
        setLaunchDraft((prev) => ({
          ...prev,
          [target]: [...(prev[target] || []), ...uploaded],
        }));
        notify('ok', `${uploaded.length} arquivo(s) enviado(s) com sucesso.`);
      }
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Falha ao enviar mídia.');
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleAnalyzePhotosAI = async () => {
    const gallery = launchDraft.mediaGallery || [];
    if (gallery.length === 0) {
      notify('err', 'Envie pelo menos uma fotografia do lançamento antes de usar a IA.');
      return;
    }
    setAnalyzingAI(true);
    try {
      const response = await analyzeLaunchPhotosWithAI(
        gallery.map((g) => ({ url: g.url })),
        {
          title: launchDraft.title,
          city: launchDraft.city,
          neighborhood: launchDraft.neighborhood,
          developer: launchDraft.developer,
          status: launchDraft.status,
          category: launchDraft.category,
          mcmvEligible: launchDraft.mcmvEligible,
          fgtsAccepted: launchDraft.fgtsAccepted,
          entryFacilitated: launchDraft.entryFacilitated,
          bedrooms: launchDraft.bedrooms,
          areaMin: launchDraft.areaMin,
          priceLabel: launchDraft.priceLabel,
        },
      );

      const { result } = response;
      const analyses = result.photoAnalyses || [];

      const updatedGallery: MediaItem[] = gallery.map((item, idx) => {
        const match = analyses.find((a) => a.index === idx);
        return {
          ...item,
          roomLabel: match?.roomLabel || item.roomLabel || `Ambiente ${idx + 1}`,
          caption: match?.caption || item.caption || '',
          enhancementTip: match?.enhancementTip || '',
          isFloorPlan: Boolean(match?.isFloorPlan ?? item.isFloorPlan),
          priorityOrder: match?.priorityOrder ?? idx + 1,
        };
      });

      // Separate floor plans if AI detected any, and sort gallery by priorityOrder
      const sortedGallery = [...updatedGallery].sort(
        (a, b) => (a.priorityOrder || 99) - (b.priorityOrder || 99),
      );

      const tourScript: TourScene[] = (result.tourScript || []).map((s) => ({
        imageIndex: s.imageIndex ?? 0,
        sceneTitle: s.sceneTitle || 'Ambiente',
        narration: s.narration || '',
        cameraMotion: s.cameraMotion || 'zoom-in',
      }));

      setLaunchDraft((prev) => ({
        ...prev,
        mediaGallery: sortedGallery,
        description: result.commercialDescription || prev.description,
        commercialCopy: result.commercialCopy || prev.commercialCopy,
        mcmvConditions: result.mcmvConditionsText || prev.mcmvConditions,
        differentials: result.differentials || prev.differentials,
        seoTitle: result.seoTitle || prev.seoTitle,
        seoDescription: result.seoDescription || prev.seoDescription,
        tourScript,
      }));
      if (result.differentials && result.differentials.length > 0) {
        setDifferentialsInput(result.differentials.join('\n'));
      }

      notify(
        'ok',
        'IA analisou os ambientes, organizou as fotos e gerou a apresentação comercial.',
      );
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Erro ao analisar imagens com IA.');
    } finally {
      setAnalyzingAI(false);
    }
  };

  const handleSaveLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!launchDraft.title || launchDraft.title.trim().length < 2) {
      notify('err', 'Informe o nome do lançamento.');
      return;
    }

    setSavingLaunch(true);
    try {
      const parsedDiffs = differentialsInput
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload: Partial<Launch> = {
        ...launchDraft,
        slug: slugify(launchDraft.slug || launchDraft.title || 'lancamento'),
        differentials: parsedDiffs,
      };

      if (editingLaunchId) {
        await updateLaunch(editingLaunchId, tenantId, user.uid, payload);
        notify('ok', 'Lançamento atualizado com sucesso.');
      } else {
        await createLaunch(tenantId, user.uid, payload);
        notify('ok', 'Lançamento cadastrado com sucesso.');
      }

      handleResetLaunchEditor();
      await loadAdminData();
      await refreshPublicData();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Erro ao salvar lançamento.');
    } finally {
      setSavingLaunch(false);
    }
  };

  const handleToggleLaunchPublish = async (launch: Launch) => {
    if (!user) return;
    try {
      await updateLaunch(launch.id, tenantId, user.uid, {
        ...launch,
        published: !launch.published,
      });
      await loadAdminData();
      await refreshPublicData();
      notify(
        'ok',
        !launch.published ? 'Lançamento publicado no site.' : 'Lançamento movido para rascunho.',
      );
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Erro ao alterar publicação.');
    }
  };

  const handleDeleteLaunch = async (id: string) => {
    try {
      await removeLaunch(id);
      if (editingLaunchId === id) handleResetLaunchEditor();
      await loadAdminData();
      await refreshPublicData();
      notify('ok', 'Lançamento excluído.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Erro ao excluir.');
    }
  };

  // --- Landing Page Handlers ---
  const handleGenerateLpAI = async () => {
    const launch = launches.find((l) => l.id === selectedLaunchForLp);
    if (!launch) {
      notify('err', 'Selecione um lançamento cadastrado.');
      return;
    }
    setGeneratingLpAI(true);
    try {
      const generated = await generateLandingCopyWithAI({
        title: launch.title,
        city: launch.city,
        neighborhood: launch.neighborhood,
        priceLabel: launch.priceLabel,
        mcmvEligible: launch.mcmvEligible,
        fgtsAccepted: launch.fgtsAccepted,
        entryFacilitated: launch.entryFacilitated,
        bedrooms: launch.bedrooms,
        areaMin: launch.areaMin,
        differentials: launch.differentials,
      });
      setLpDraft({
        launchId: launch.id,
        title: launch.title,
        slug: slugify(`oferta-${launch.slug}`),
        headline: generated.headline,
        subheadline: generated.subheadline,
        ctaText: generated.ctaText,
        highlights: generated.highlights,
        seoTitle: generated.seoTitle,
        seoDescription: generated.seoDescription,
        published: true,
      });
      setLpHighlightsInput((generated.highlights || []).join('\n'));
      notify('ok', 'Conteúdo da Landing Page gerado com IA. Revise e salve.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Erro ao gerar Landing Page.');
    } finally {
      setGeneratingLpAI(false);
    }
  };

  const handleSaveLandingPage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const launchId = lpDraft.launchId || selectedLaunchForLp;
    if (!launchId || !lpDraft.title || !lpDraft.headline) {
      notify('err', 'Selecione um lançamento e preencha título e headline.');
      return;
    }
    try {
      const highlights = lpHighlightsInput
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = {
        ...lpDraft,
        launchId,
        slug: slugify(lpDraft.slug || lpDraft.title),
        highlights,
      };
      if (editingLpId) {
        await updateLandingPage(editingLpId, payload);
        notify('ok', 'Landing Page atualizada.');
      } else {
        await createLandingPage(tenantId, user.uid, payload);
        notify('ok', 'Landing Page criada.');
      }
      setEditingLpId(null);
      setLpDraft({
        title: '',
        slug: '',
        headline: '',
        subheadline: '',
        ctaText: 'Simular Minha Entrada',
        highlights: [],
        published: true,
      });
      setLpHighlightsInput('');
      await loadAdminData();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Erro ao salvar Landing Page.');
    }
  };

  const handleDuplicateLandingPage = async (lp: LandingPage) => {
    if (!user) return;
    try {
      await createLandingPage(tenantId, user.uid, {
        ...lp,
        title: `${lp.title} (Cópia)`,
        slug: `${lp.slug}-copia-${Date.now().toString().slice(-4)}`,
        published: false,
      });
      await loadAdminData();
      notify('ok', 'Landing Page duplicada como rascunho.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Erro ao duplicar.');
    }
  };

  // --- Leads Export ---
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (leadFilterStatus !== 'all' && lead.status !== leadFilterStatus) return false;
      if (leadSearch.trim()) {
        const needle = leadSearch.trim().toLowerCase();
        const hay = `${lead.name} ${lead.phone} ${lead.email || ''} ${lead.launchTitle || ''}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [leads, leadFilterStatus, leadSearch]);

  const handleExportLeadsCsv = () => {
    const header = ['Nome', 'Telefone', 'Email', 'Interesse', 'Lançamento', 'Renda', 'FGTS', 'Status'];
    const rows = filteredLeads.map((l) => [
      `"${(l.name || '').replace(/"/g, '""')}"`,
      `"${(l.phone || '').replace(/"/g, '""')}"`,
      `"${(l.email || '').replace(/"/g, '""')}"`,
      l.interestType,
      `"${(l.launchTitle || '').replace(/"/g, '""')}"`,
      l.monthlyIncome ?? '',
      l.fgtsAmount ?? '',
      l.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-${tenantId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Settings Upload & Save ---
  const handleUploadSettingImage = async (
    file: File | undefined,
    field: 'brokerPhotoUrl' | 'heroImageUrl' | 'logoUrl',
  ) => {
    if (!file) return;
    try {
      const res = await uploadMediaFile(file);
      setSettingsDraft((prev) => ({ ...prev, [field]: res.url }));
      notify('ok', 'Imagem atualizada. Clique em Salvar Configurações para publicar.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Erro no upload.');
    }
  };

  const handleApplyThemeNow = async (presetId?: ThemePresetId) => {
    if (!user) return;
    const chosenId = presetId || settingsDraft.themePreset;
    const nextDraft: TenantConfig = {
      ...settingsDraft,
      themePreset: chosenId,
      accentColor: '',
      primaryColor: '',
      backgroundColor: '',
      fontDisplay: '',
      fontBody: '',
    };
    setSettingsDraft(nextDraft);
    applyTenantTheme(nextDraft);
    setSavingTheme(true);
    try {
      await saveTenantConfig(tenantId, user.uid, nextDraft);
      setTenantConfigLocal(nextDraft);
      await refreshPublicData();
      const label = THEME_PRESETS[chosenId]?.name || chosenId;
      notify('ok', `${label} salvo e aplicado em todo o site público!`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Erro ao salvar tema.');
    } finally {
      setSavingTheme(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingSettings(true);
    try {
      await saveTenantConfig(tenantId, user.uid, settingsDraft);
      setTenantConfigLocal(settingsDraft);
      await refreshPublicData();
      notify('ok', 'Configurações do site e tema salvas com sucesso.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Erro ao salvar configurações.');
    } finally {
      setSavingSettings(false);
    }
  };

  const mapAuthError = (err: unknown): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'E-mail ou senha inválidos. Confirme que o usuário administrativo está cadastrado no Firebase Authentication.';
      case 'auth/invalid-email':
        return 'Formato de e-mail inválido.';
      case 'auth/operation-not-allowed':
        return 'O login por E-mail/Senha ainda não foi ativado no Firebase Authentication.';
      case 'auth/too-many-requests':
        return 'Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.';
      case 'auth/unauthorized-domain':
        return `O domínio ${window.location.hostname} precisa ser autorizado em Firebase Authentication → Settings → Authorized domains.`;
      case 'auth/popup-closed-by-user':
        return 'A janela de login Google foi fechada antes da conclusão.';
      case 'auth/network-request-failed':
        return 'Falha de conexão com a rede. Tente novamente em instantes.';
      default:
        return err instanceof Error ? err.message : 'Não foi possível concluir o login.';
    }
  };

  const extractAuthCode = (err: unknown): string =>
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Informe seu e-mail e sua senha administrativa.');
      setLoginErrorCode(null);
      return;
    }
    setLoggingIn(true);
    setLoginError(null);
    setLoginErrorCode(null);
    try {
      await signInWithEmail(loginEmail, loginPassword);
    } catch (err) {
      setLoginErrorCode(extractAuthCode(err));
      setLoginError(mapAuthError(err));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoggingIn(true);
    setLoginError(null);
    setLoginErrorCode(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setLoginErrorCode(extractAuthCode(err));
      setLoginError(mapAuthError(err));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleCheckVerification = async () => {
    setReloadingVerification(true);
    setLoginError(null);
    try {
      await reloadAuthUser();
    } catch (err) {
      setLoginError(mapAuthError(err));
    } finally {
      setReloadingVerification(false);
    }
  };

  // --- Auth Gate ---
  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-[var(--text-secondary)]">
        Verificando autenticação...
      </div>
    );
  }

  if (!user || !isAdmin) {
    const isUnverifiedGoogleAdmin =
      Boolean(user) &&
      !user?.emailVerified &&
      (user?.email || '').toLowerCase() === 'nonhu2490@gmail.com';

    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full p-8 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[var(--accent-primary)]">
              Área Administrativa
            </div>
            <h1 className="font-display text-2xl font-semibold">
              Painel do Corretor
            </h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Informe seu login e senha para acessar o painel e gerenciar imóveis, clientes e configurações do site.
            </p>
          </div>

          {user && !isAdmin && (
            <div className="p-3.5 text-xs bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 rounded-[var(--radius-btn)] space-y-2">
              {isUnverifiedGoogleAdmin ? (
                <>
                  <p className="font-medium">
                    A conta {user.email} ainda precisa confirmar o e-mail no Firebase para liberar o acesso.
                  </p>
                  <button
                    type="button"
                    onClick={handleCheckVerification}
                    disabled={reloadingVerification}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-amber-600/40 rounded-[var(--radius-btn)] hover:bg-amber-500/15 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${reloadingVerification ? 'animate-spin' : ''}`} />
                    <span>{reloadingVerification ? 'Verificando...' : 'Atualizar acesso'}</span>
                  </button>
                </>
              ) : (
                <p>
                  A conta {user.email} não possui permissão para acessar este painel.
                </p>
              )}
            </div>
          )}

          {loginError && (
            <div className="p-3.5 text-xs bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 rounded-2xl space-y-2.5">
              <p className="font-medium leading-relaxed">{loginError}</p>
              {(loginErrorCode === 'auth/invalid-credential' ||
                loginErrorCode === 'auth/wrong-password' ||
                loginErrorCode === 'auth/user-not-found') && (
                <div className="pt-2 border-t border-red-500/20 space-y-2 text-[11px] leading-relaxed text-[var(--text-primary)]">
                  <p>
                    Se a conta ainda não foi cadastrada (ou a senha foi diferente), adicione ou redefina{' '}
                    <strong>{loginEmail.trim() || 'admin@x.com'}</strong> uma única vez no Firebase:
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-[var(--text-secondary)]">
                    <li>Abra a lista de usuários do Firebase Authentication abaixo</li>
                    <li>Clique em <strong>Add user</strong> (ou edite a senha) para o e-mail desejado</li>
                    <li>Volte aqui e clique em <strong>Entrar no Painel</strong></li>
                  </ol>
                  <a
                    href="https://console.firebase.google.com/project/gen-lang-client-0246841778/authentication/users"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-medium hover:bg-[var(--bg-subtle)] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Abrir Usuários no Firebase</span>
                  </a>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <label className="block space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <span>E-mail administrativo</span>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 absolute left-3 text-[var(--text-secondary)] pointer-events-none" />
                <input
                  type="email"
                  autoComplete="username"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@x.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
            </label>

            <label className="block space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <span>Senha</span>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 absolute left-3 text-[var(--text-secondary)] pointer-events-none" />
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  className="w-full pl-9 pr-10 py-2.5 text-sm text-[var(--text-primary)] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  aria-label={showLoginPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute right-2.5 p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 px-4 text-sm font-medium bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-[var(--radius-btn)] hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? 'Entrando...' : 'Entrar no Painel'}
            </button>
          </form>

          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
            <span className="flex-1 h-px bg-[var(--border-hairline)]" />
            <span>ou</span>
            <span className="flex-1 h-px bg-[var(--border-hairline)]" />
          </div>

          <div className="space-y-3">
            <button
              type="button"
              disabled={loggingIn}
              onClick={handleGoogleLogin}
              className="btn-pill-secondary w-full py-2.5 px-4 text-sm font-medium disabled:opacity-60"
            >
              Entrar com Google (acesso imediato)
            </button>
            {user && (
              <button
                type="button"
                onClick={logout}
                className="w-full py-2 px-4 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Sair da conta atual
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const publishedCount = launches.filter((l) => l.published).length;
  const newLeadsCount = leads.filter((l) => l.status === 'novo').length;

  const sidebarItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Visão Geral', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'launches', label: 'Lançamentos & IA', icon: <Building2 className="w-4 h-4" /> },
    { id: 'landing_pages', label: 'Landing Pages', icon: <FileText className="w-4 h-4" /> },
    { id: 'leads', label: 'Leads & Simulações', icon: <Users className="w-4 h-4" /> },
    { id: 'testimonials', label: 'Depoimentos Reais', icon: <MessageSquareQuote className="w-4 h-4" /> },
    { id: 'settings', label: 'Site, Marca & Temas', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-[85vh] max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 overflow-x-clip">
      {/* Sidebar */}
      <aside className="lg:col-span-3 space-y-6">
        <div className="p-5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-4">
          <div>
            <div className="text-xs text-[var(--text-secondary)]">Site ativo ({tenantId})</div>
            <div className="font-display text-lg font-semibold truncate">
              {tenantConfig.commercialName}
            </div>
            <div className="text-xs text-[var(--text-secondary)] truncate">{user.email}</div>
          </div>

          <nav className="space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full px-3.5 py-2.5 text-sm font-medium rounded-[var(--radius-btn)] flex items-center gap-2.5 transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full py-2 px-3 text-xs font-medium border border-[var(--border-hairline)] rounded-[var(--radius-btn)] hover:bg-[var(--bg-subtle)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Ver Site Público</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="w-full py-2 px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:col-span-9 space-y-6">
        {statusMessage && (
          <div
            className={`p-4 text-sm rounded-[var(--radius-btn)] border ${
              statusMessage.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                : 'bg-red-500/10 border-red-500/30 text-red-800 dark:text-red-200'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        {/* TAB 1: DASHBOARD */}
        {tab === 'dashboard' && (
          <div className="space-y-8">
            <div>
              <h1 className="font-display text-2xl font-semibold">Visão Geral do Site</h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Indicadores reais de lançamentos, landing pages e atendimento.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Lançamentos Publicados', value: publishedCount },
                { label: 'Total no Portfólio', value: launches.length },
                { label: 'Landing Pages Ativas', value: landingPages.filter((p) => p.published).length },
                { label: 'Leads Recebidos', value: `${leads.length} (${newLeadsCount} novos)` },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="p-5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-1"
                >
                  <div className="text-xs text-[var(--text-secondary)]">{kpi.label}</div>
                  <div className="font-mono-num text-2xl font-semibold">{kpi.value}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold">Leads Recentes</h2>
                  <button
                    type="button"
                    onClick={() => setTab('leads')}
                    className="text-xs text-[var(--accent-primary)] underline cursor-pointer"
                  >
                    Gerenciar todos
                  </button>
                </div>
                {leads.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Nenhum lead registrado até o momento.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-hairline)]">
                    {leads.slice(0, 5).map((lead) => (
                      <div key={lead.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <div className="font-medium truncate">{lead.name}</div>
                          <div className="text-[var(--text-secondary)] truncate">
                            {lead.launchTitle || lead.interestType} · {lead.phone}
                          </div>
                        </div>
                        <span className="font-mono-num shrink-0">{LEAD_STATUS_LABELS[lead.status]}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold">Engajamento & Acessos</h2>
                  <span className="font-mono-num text-xs text-[var(--text-secondary)]">
                    {analytics.length} eventos
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-[var(--border-hairline)]">
                    <span>Visualizações de Lançamentos</span>
                    <span className="font-mono-num font-semibold">
                      {analytics.filter((a) => a.eventType === 'launch_view').length}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[var(--border-hairline)]">
                    <span>Acessos em Landing Pages</span>
                    <span className="font-mono-num font-semibold">
                      {analytics.filter((a) => a.eventType === 'landing_view').length}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span>Cliques para WhatsApp</span>
                    <span className="font-mono-num font-semibold">
                      {analytics.filter((a) => a.eventType === 'whatsapp_click').length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LAUNCHES + AI STUDIO */}
        {tab === 'launches' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-semibold">
                  {editingLaunchId ? 'Editar Lançamento' : 'Cadastrar Lançamento com IA'}
                </h1>
                <p className="text-sm text-[var(--text-secondary)]">
                  Envie as fotos do empreendimento, deixe a IA identificar ambientes e gerar a apresentação comercial, revise e publique.
                </p>
              </div>
              {editingLaunchId && (
                <button
                  type="button"
                  onClick={handleResetLaunchEditor}
                  className="px-4 py-2 text-xs font-medium border border-[var(--border-hairline)] rounded-[var(--radius-btn)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Novo Lançamento</span>
                </button>
              )}
            </div>

            <form
              onSubmit={handleSaveLaunch}
              className="p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-6"
            >
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Nome do Lançamento / Empreendimento *
                  </label>
                  <input
                    type="text"
                    required
                    value={launchDraft.title || ''}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({
                        ...p,
                        title: e.target.value,
                        slug: editingLaunchId ? p.slug : slugify(e.target.value),
                      }))
                    }
                    placeholder="Ex.: Residencial Parque das Flores"
                    className="w-full px-3.5 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Incorporadora / Construtora
                  </label>
                  <input
                    type="text"
                    value={launchDraft.developer || ''}
                    onChange={(e) => setLaunchDraft((p) => ({ ...p, developer: e.target.value }))}
                    className="w-full px-3.5 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Status do Lançamento
                  </label>
                  <select
                    value={launchDraft.status || 'lancamento'}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, status: e.target.value as LaunchStatus }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  >
                    <option value="lancamento">Lançamento</option>
                    <option value="em_obras">Em Obras</option>
                    <option value="entrega_prevista">Entrega Prevista</option>
                    <option value="pronto">Pronto para Morar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Categoria
                  </label>
                  <select
                    value={launchDraft.category || 'apartamento'}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({
                        ...p,
                        category: e.target.value as LaunchCategory,
                      }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  >
                    <option value="apartamento">Apartamento</option>
                    <option value="casa">Casa</option>
                    <option value="condominio">Condomínio Clube</option>
                    <option value="comercial">Comercial</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Previsão de Entrega
                  </label>
                  <input
                    type="text"
                    value={launchDraft.deliveryForecast || ''}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, deliveryForecast: e.target.value }))
                    }
                    placeholder="Ex.: Dez/2027"
                    className="w-full px-3.5 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={launchDraft.city || ''}
                    onChange={(e) => setLaunchDraft((p) => ({ ...p, city: e.target.value }))}
                    className="w-full px-3.5 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Bairro
                  </label>
                  <input
                    type="text"
                    value={launchDraft.neighborhood || ''}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, neighborhood: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Código Interno
                  </label>
                  <input
                    type="text"
                    value={launchDraft.code || ''}
                    onChange={(e) => setLaunchDraft((p) => ({ ...p, code: e.target.value }))}
                    placeholder="Ex.: LANC-01"
                    className="w-full px-3.5 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
              </div>

              {/* Numeric Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Preço inicial (R$)
                  </label>
                  <input
                    type="number"
                    value={launchDraft.priceMin ?? ''}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({
                        ...p,
                        priceMin: e.target.value ? Number(e.target.value) : undefined,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Área mín. (m²)
                  </label>
                  <input
                    type="number"
                    value={launchDraft.areaMin ?? ''}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({
                        ...p,
                        areaMin: e.target.value ? Number(e.target.value) : undefined,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Quartos
                  </label>
                  <input
                    type="number"
                    value={launchDraft.bedrooms ?? 2}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, bedrooms: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Suítes
                  </label>
                  <input
                    type="number"
                    value={launchDraft.suites ?? 0}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, suites: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Banheiros
                  </label>
                  <input
                    type="number"
                    value={launchDraft.bathrooms ?? 1}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, bathrooms: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Vagas
                  </label>
                  <input
                    type="number"
                    value={launchDraft.parkingSpots ?? 1}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, parkingSpots: Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
              </div>

              {/* Financing Flags */}
              <div className="flex flex-wrap gap-5 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(launchDraft.fgtsAccepted)}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, fgtsAccepted: e.target.checked }))
                    }
                    className="accent-[var(--accent-primary)]"
                  />
                  <span>Aceita FGTS</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(launchDraft.entryFacilitated)}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, entryFacilitated: e.target.checked }))
                    }
                    className="accent-[var(--accent-primary)]"
                  />
                  <span>Entrada Facilitada</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(launchDraft.featured)}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, featured: e.target.checked }))
                    }
                    className="accent-[var(--accent-primary)]"
                  />
                  <span>Destaque na Home</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-[var(--accent-primary)]">
                  <input
                    type="checkbox"
                    checked={Boolean(launchDraft.published)}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, published: e.target.checked }))
                    }
                    className="accent-[var(--accent-primary)]"
                  />
                  <span>Publicar no site</span>
                </label>
              </div>

              {/* Media Upload + AI Studio Pipeline */}
              <div className="p-5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[var(--radius-card)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">
                      Fotografias, Plantas e Inteligência Artificial
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Envie fotos reais do lançamento para organização automática, legendas e descrição comercial com IA.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-3.5 py-2 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-btn)] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[var(--bg-subtle)]">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingMedia ? 'Enviando...' : 'Enviar Fotos'}</span>
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleUploadLaunchFiles(e.target.files, 'mediaGallery')}
                      />
                    </label>

                    <label className="px-3.5 py-2 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-btn)] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[var(--bg-subtle)]">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Enviar Plantas</span>
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleUploadLaunchFiles(e.target.files, 'floorPlans')}
                      />
                    </label>

                    <button
                      type="button"
                      disabled={analyzingAI || (launchDraft.mediaGallery || []).length === 0}
                      onClick={handleAnalyzePhotosAI}
                      className="px-4 py-2 text-xs font-medium bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-[var(--radius-btn)] inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {analyzingAI
                          ? 'Analisando imagens...'
                          : 'Analisar Fotos e Gerar Apresentação IA'}
                      </span>
                    </button>
                  </div>
                </div>

                {(launchDraft.mediaGallery || []).length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                    {(launchDraft.mediaGallery || []).map((media, idx) => (
                      <div
                        key={`${media.url}-${idx}`}
                        className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-btn)] overflow-hidden"
                      >
                        <div className="relative aspect-[4/3]">
                          <img
                            src={media.url}
                            alt={media.roomLabel || `Foto ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setLaunchDraft((p) => ({
                                ...p,
                                mediaGallery: (p.mediaGallery || []).filter((_, i) => i !== idx),
                              }))
                            }
                            className="absolute top-1.5 right-1.5 p-1 bg-black/75 text-white rounded cursor-pointer"
                            aria-label="Remover foto"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="p-2 space-y-1">
                          <input
                            type="text"
                            value={media.roomLabel || ''}
                            onChange={(e) => {
                              const next = [...(launchDraft.mediaGallery || [])];
                              next[idx] = { ...next[idx], roomLabel: e.target.value };
                              setLaunchDraft((p) => ({ ...p, mediaGallery: next }));
                            }}
                            placeholder="Ambiente (ex.: Fachada)"
                            className="w-full px-2 py-1 text-[11px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded"
                          />
                          {media.caption && (
                            <p className="text-[10px] text-[var(--text-secondary)] line-clamp-2">
                              {media.caption}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Copy & Descriptions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Apresentação Comercial (Foco em Lançamento)
                  </label>
                  <textarea
                    rows={5}
                    value={launchDraft.commercialCopy || ''}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, commercialCopy: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Condições de Pagamento &amp; Financiamento
                  </label>
                  <textarea
                    rows={5}
                    value={launchDraft.mcmvConditions || ''}
                    onChange={(e) =>
                      setLaunchDraft((p) => ({ ...p, mcmvConditions: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Diferenciais do Condomínio (um por linha)
                  </label>
                  <textarea
                    rows={4}
                    value={differentialsInput}
                    onChange={(e) => setDifferentialsInput(e.target.value)}
                    placeholder="Piscina adulto e infantil&#10;Salão de festas&#10;Bicicletário"
                    className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Título SEO
                    </label>
                    <input
                      type="text"
                      value={launchDraft.seoTitle || ''}
                      onChange={(e) =>
                        setLaunchDraft((p) => ({ ...p, seoTitle: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Descrição SEO
                    </label>
                    <textarea
                      rows={2}
                      value={launchDraft.seoDescription || ''}
                      onChange={(e) =>
                        setLaunchDraft((p) => ({ ...p, seoDescription: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingLaunch}
                  className="px-6 py-2.5 text-sm font-medium bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-[var(--radius-btn)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  {savingLaunch
                    ? 'Salvando...'
                    : editingLaunchId
                      ? 'Salvar Alterações'
                      : 'Salvar Lançamento'}
                </button>
              </div>
            </form>

            {/* Existing Launches List */}
            <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--border-hairline)] font-semibold text-sm">
                Lançamentos Cadastrados ({launches.length})
              </div>
              {launches.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
                  Nenhum imóvel real cadastrado ainda. Os 3 imóveis de demonstração exibidos no site desaparecem automaticamente assim que você cadastrar o primeiro imóvel real acima.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-hairline)]">
                  {launches.map((l) => (
                    <div
                      key={l.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={
                            l.mediaGallery?.[0]?.url ||
                            '/src/assets/images/hero_gabilins_sp_1798486332465.jpg'
                          }
                          alt={l.title}
                          referrerPolicy="no-referrer"
                          className="w-16 h-12 object-cover rounded shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-medium text-sm truncate">{l.title}</div>
                          <div className="text-xs text-[var(--text-secondary)] truncate">
                            {LAUNCH_STATUS_LABELS[l.status]} ·{' '}
                            {l.published ? 'Publicado' : 'Rascunho'} ·{' '}
                            {formatCurrencyBRL(l.priceMin)}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleLaunchPublish(l)}
                          className="px-3 py-1.5 text-xs border border-[var(--border-hairline)] rounded-[var(--radius-btn)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          {l.published ? 'Despublicar' : 'Publicar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectEditLaunch(l)}
                          className="px-3 py-1.5 text-xs bg-[var(--bg-subtle)] rounded-[var(--radius-btn)] cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/lancamento/${l.slug}`)}
                          className="p-1.5 border border-[var(--border-hairline)] rounded-[var(--radius-btn)] cursor-pointer"
                          title="Visualizar página"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLaunch(l.id)}
                          className="p-1.5 text-red-600 border border-[var(--border-hairline)] rounded-[var(--radius-btn)] cursor-pointer"
                          title="Excluir"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: LANDING PAGES */}
        {tab === 'landing_pages' && (
          <div className="space-y-8">
            <div>
              <h1 className="font-display text-2xl font-semibold">
                Gerador de Landing Pages de Lançamento
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Selecione um empreendimento e gere páginas comerciais exclusivas em /oferta/slug com SEO próprio.
              </p>
            </div>

            <form
              onSubmit={handleSaveLandingPage}
              className="p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-5"
            >
              <div className="flex flex-wrap items-end gap-4">
                <div className="w-full sm:flex-1 sm:min-w-[220px]">
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Lançamento Base
                  </label>
                  <select
                    value={selectedLaunchForLp}
                    onChange={(e) => setSelectedLaunchForLp(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  >
                    <option value="">Selecione um lançamento...</option>
                    {launches.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={generatingLpAI || !selectedLaunchForLp}
                  onClick={handleGenerateLpAI}
                  className="px-4 py-2 text-xs font-medium bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-[var(--radius-btn)] inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{generatingLpAI ? 'Gerando...' : 'Gerar Copy com IA'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Título Interno *
                  </label>
                  <input
                    type="text"
                    required
                    value={lpDraft.title || ''}
                    onChange={(e) =>
                      setLpDraft((p) => ({
                        ...p,
                        title: e.target.value,
                        slug: editingLpId ? p.slug : slugify(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Slug da URL (/oferta/...)
                  </label>
                  <input
                    type="text"
                    value={lpDraft.slug || ''}
                    onChange={(e) => setLpDraft((p) => ({ ...p, slug: slugify(e.target.value) }))}
                    className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Headline Principal *
                  </label>
                  <input
                    type="text"
                    required
                    value={lpDraft.headline || ''}
                    onChange={(e) => setLpDraft((p) => ({ ...p, headline: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Subheadline
                  </label>
                  <textarea
                    rows={2}
                    value={lpDraft.subheadline || ''}
                    onChange={(e) => setLpDraft((p) => ({ ...p, subheadline: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    Destaques (um por linha)
                  </label>
                  <textarea
                    rows={4}
                    value={lpHighlightsInput}
                    onChange={(e) => setLpHighlightsInput(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Texto do Botão (CTA)
                    </label>
                    <input
                      type="text"
                      value={lpDraft.ctaText || ''}
                      onChange={(e) => setLpDraft((p) => ({ ...p, ctaText: e.target.value }))}
                      className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(lpDraft.published)}
                      onChange={(e) => setLpDraft((p) => ({ ...p, published: e.target.checked }))}
                      className="accent-[var(--accent-primary)]"
                    />
                    <span>Publicar Landing Page imediatamente</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-medium bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-[var(--radius-btn)] cursor-pointer"
              >
                {editingLpId ? 'Atualizar Landing Page' : 'Criar Landing Page'}
              </button>
            </form>

            <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] divide-y divide-[var(--border-hairline)]">
              {landingPages.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
                  Nenhuma Landing Page criada ainda.
                </div>
              ) : (
                landingPages.map((lp) => {
                  const views = analytics.filter(
                    (a) => a.eventType === 'landing_view' && a.targetId === lp.id,
                  ).length;
                  const lpLeads = leads.filter((l) => l.landingPageId === lp.id).length;
                  const fullUrl = `${window.location.origin}/oferta/${lp.slug}`;

                  return (
                    <div
                      key={lp.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-medium text-sm truncate">{lp.title}</div>
                        <div className="text-xs text-[var(--text-secondary)] font-mono-num">
                          /oferta/{lp.slug} · {lp.published ? 'Publicada' : 'Rascunho'} · {views}{' '}
                          acessos · {lpLeads} leads
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            await navigator.clipboard.writeText(fullUrl);
                            notify('ok', 'URL da Landing Page copiada.');
                          }}
                          className="px-2.5 py-1.5 text-xs border border-[var(--border-hairline)] rounded-[var(--radius-btn)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar URL</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/oferta/${lp.slug}`)}
                          className="px-2.5 py-1.5 text-xs border border-[var(--border-hairline)] rounded-[var(--radius-btn)] cursor-pointer"
                        >
                          Abrir
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await updateLandingPage(lp.id, { ...lp, published: !lp.published });
                            await loadAdminData();
                          }}
                          className="px-2.5 py-1.5 text-xs border border-[var(--border-hairline)] rounded-[var(--radius-btn)] cursor-pointer"
                        >
                          {lp.published ? 'Despublicar' : 'Publicar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateLandingPage(lp)}
                          className="px-2.5 py-1.5 text-xs border border-[var(--border-hairline)] rounded-[var(--radius-btn)] cursor-pointer"
                        >
                          Duplicar
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await removeLandingPage(lp.id);
                            await loadAdminData();
                          }}
                          className="p-1.5 text-red-600 border border-[var(--border-hairline)] rounded-[var(--radius-btn)] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 4: LEADS */}
        {tab === 'leads' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-semibold">Leads &amp; Simulações</h1>
                <p className="text-sm text-[var(--text-secondary)]">
                  Contatos reais recebidos pelos formulários de lançamentos e landing pages.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportLeadsCsv}
                className="px-4 py-2 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-btn)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar CSV</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                value={leadSearch}
                onChange={(e) => setLeadSearch(e.target.value)}
                placeholder="Buscar por nome, telefone ou lançamento..."
                className="w-full sm:flex-1 sm:min-w-[220px] px-3.5 py-2 text-sm bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
              />
              <select
                value={leadFilterStatus}
                onChange={(e) => setLeadFilterStatus(e.target.value)}
                className="px-3.5 py-2 text-sm bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
              >
                <option value="all">Todos os status</option>
                <option value="novo">Novo</option>
                <option value="em_atendimento">Em Atendimento</option>
                <option value="simulado">Simulação Enviada</option>
                <option value="visitou">Visita Realizada</option>
                <option value="fechado">Concluído</option>
              </select>
            </div>

            <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] divide-y divide-[var(--border-hairline)]">
              {filteredLeads.length === 0 ? (
                <div className="p-8 text-center text-sm text-[var(--text-secondary)]">
                  Nenhum lead encontrado.
                </div>
              ) : (
                filteredLeads.map((lead) => {
                  const cleanPhone = lead.phone.replace(/\D/g, '');
                  return (
                    <div key={lead.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="font-semibold text-sm">{lead.name}</div>
                        <div className="text-xs text-[var(--text-secondary)] font-mono-num">
                          {lead.phone} {lead.email ? `· ${lead.email}` : ''}
                        </div>
                        <div className="text-xs text-[var(--text-secondary)]">
                          Interesse: {lead.launchTitle || lead.interestType}
                          {lead.monthlyIncome ? ` · Renda: ${formatCurrencyBRL(lead.monthlyIncome)}` : ''}
                          {lead.fgtsAmount ? ` · FGTS: ${formatCurrencyBRL(lead.fgtsAmount)}` : ''}
                        </div>
                        {lead.message && (
                          <p className="text-xs text-[var(--text-primary)] pt-1">{lead.message}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          value={lead.status}
                          onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className="px-3 py-1.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                        >
                          {Object.entries(LEAD_STATUS_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                        {cleanPhone.length >= 10 && (
                          <a
                            href={`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(
                              `Olá ${lead.name}, aqui é ${tenantConfig.brokerName} (${tenantConfig.commercialName}) sobre sua simulação imobiliária!`,
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 text-xs font-medium bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-[var(--radius-btn)]"
                          >
                            WhatsApp
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => removeLead(lead.id)}
                          className="p-1.5 text-red-600 border border-[var(--border-hairline)] rounded-[var(--radius-btn)] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 5: TESTIMONIALS */}
        {tab === 'testimonials' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-2xl font-semibold">Depoimentos Reais</h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Publique apenas relatos verídicos de clientes atendidos.
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!user || !newTestiName.trim() || newTestiQuote.trim().length < 10) return;
                await createTestimonial(tenantId, user.uid, {
                  clientName: newTestiName.trim(),
                  context: newTestiContext.trim(),
                  quote: newTestiQuote.trim(),
                  published: true,
                });
                setNewTestiName('');
                setNewTestiContext('');
                setNewTestiQuote('');
                await loadAdminData();
                await refreshPublicData();
                notify('ok', 'Depoimento adicionado.');
              }}
              className="p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={newTestiName}
                  onChange={(e) => setNewTestiName(e.target.value)}
                  placeholder="Nome do cliente"
                  className="px-3.5 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                />
                <input
                  type="text"
                  value={newTestiContext}
                  onChange={(e) => setNewTestiContext(e.target.value)}
                  placeholder="Empreendimento / Bairro (opcional)"
                  className="px-3.5 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                />
              </div>
              <textarea
                rows={3}
                required
                value={newTestiQuote}
                onChange={(e) => setNewTestiQuote(e.target.value)}
                placeholder="Depoimento real do cliente..."
                className="w-full px-3.5 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
              />
              <button
                type="submit"
                className="px-5 py-2 text-xs font-medium bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-[var(--radius-btn)] cursor-pointer"
              >
                Publicar Depoimento
              </button>
            </form>

            <div className="space-y-3">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="font-semibold text-sm">{t.clientName}</div>
                    {t.context && (
                      <div className="text-xs text-[var(--text-secondary)]">{t.context}</div>
                    )}
                    <p className="text-sm mt-1">“{t.quote}”</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await removeTestimonial(t.id);
                      await loadAdminData();
                      await refreshPublicData();
                    }}
                    className="p-1.5 text-red-600 border border-[var(--border-hairline)] rounded-[var(--radius-btn)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: SITE CONFIG, BRAND & THEMES */}
        {tab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="space-y-8">
            <div>
              <h1 className="font-display text-2xl font-semibold">
                Identidade Visual, Corretor e Temas
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Todas as alterações refletem no site público imediatamente sem editar código.
              </p>
            </div>

            {/* Theme Presets (2 selectable full-site themes) */}
            <div className="p-5 sm:p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-secondary)]">
                    <Palette className="w-3.5 h-3.5" />
                    <span>Paleta Completa do Site</span>
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold">
                    Tema do Site
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    Escolha entre o Tema Atual ou o Tema RE/MAX Prospera. Ao salvar, a paleta muda imediatamente para todos os visitantes.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={savingTheme}
                  onClick={() => handleApplyThemeNow()}
                  className="btn-pill-primary px-5 py-2.5 text-xs sm:text-sm font-medium shrink-0 disabled:opacity-60"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{savingTheme ? 'Aplicando tema...' : 'Aplicar Tema no Site'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SELECTABLE_THEME_IDS.map((themeId) => {
                  const preset = THEME_PRESETS[themeId];
                  const isSelected = settingsDraft.themePreset === preset.id;
                  const isLive = tenantConfig.themePreset === preset.id;

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        const next: TenantConfig = {
                          ...settingsDraft,
                          themePreset: preset.id,
                          accentColor: '',
                          primaryColor: '',
                          backgroundColor: '',
                          fontDisplay: '',
                          fontBody: '',
                        };
                        setSettingsDraft(next);
                        applyTenantTheme(next);
                      }}
                      className={`group text-left rounded-2xl border-2 transition-all overflow-hidden cursor-pointer flex flex-col ${
                        isSelected
                          ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-secondary)]/35 shadow-md'
                          : 'border-[var(--border-hairline)] hover:border-[var(--text-secondary)]/45'
                      }`}
                    >
                      {/* Miniature Visual Palette Preview Header */}
                      {preset.id === 'remax_prospera' ? (
                        <div className="relative w-full h-28 bg-[#F8F7F4] border-b border-[#031B44]/10 flex flex-col justify-between overflow-hidden">
                          <div
                            aria-hidden="true"
                            className="h-1.5 w-full shrink-0"
                            style={{
                              background:
                                'linear-gradient(90deg, #6B0000 0%, #E11B22 32%, #F8F7F4 48%, #F8F7F4 52%, #0044FF 68%, #031B44 100%)',
                            }}
                          />
                          <div className="flex-1 px-5 flex items-center justify-between gap-4">
                            <img
                              src="/assets/aistudio/image_597281c4.png"
                              alt="RE/MAX Prospera"
                              className="h-14 w-auto object-contain max-w-[68%]"
                            />
                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              <span className="h-2.5 w-14 rounded-full bg-[#031B44]" />
                              <span className="h-2 w-10 rounded-full bg-[#E11B22]" />
                              <span className="h-2 w-12 rounded-full bg-[#0044FF]" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="relative w-full h-28 bg-[#FAF9F6] border-b border-[#1C1917]/10 flex flex-col justify-between overflow-hidden">
                          <div
                            aria-hidden="true"
                            className="h-1.5 w-full shrink-0"
                            style={{
                              background:
                                'linear-gradient(90deg, #1C1917 0%, #9A7542 60%, #E0C694 100%)',
                            }}
                          />
                          <div className="flex-1 px-5 flex items-center justify-between gap-4">
                            <div className="space-y-1">
                              <div className="font-['Cormorant_Garamond',serif] text-2xl font-semibold text-[#1C1917] leading-none">
                                Editorial
                              </div>
                              <div className="text-[10px] tracking-[0.16em] uppercase text-[#9A7542]">
                                Alabastro &amp; Bronze
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              <span className="h-2.5 w-14 rounded-full bg-[#1C1917]" />
                              <span className="h-2 w-10 rounded-full bg-[#9A7542]" />
                              <span className="h-2 w-12 rounded-full bg-[#E0C694]" />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Theme Card Body */}
                      <div className="p-4 sm:p-5 bg-[var(--bg-canvas)] flex-1 flex flex-col justify-between gap-4 w-full">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-display text-lg font-semibold text-[var(--text-primary)]">
                              {preset.name}
                            </span>
                            <span
                              className={`text-[10px] font-semibold uppercase tracking-[0.06em] px-2.5 py-0.5 rounded-full ${
                                isLive
                                  ? 'bg-emerald-600 text-white'
                                  : isSelected
                                    ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)]'
                                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                              }`}
                            >
                              {isLive
                                ? 'Ativo no Site'
                                : isSelected
                                  ? 'Prévia Ativa'
                                  : preset.badge || 'Disponível'}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                            {preset.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
                          <div className="flex items-center gap-1.5">
                            {preset.swatches.map((hex) => (
                              <span
                                key={hex}
                                title={hex}
                                className="w-5 h-5 rounded-full border border-black/15 shadow-xs"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                          <span className="text-[11px] font-mono-num text-[var(--text-secondary)]">
                            {isSelected ? 'Clique em Aplicar' : 'Visualizar prévia'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {settingsDraft.themePreset !== tenantConfig.themePreset && (
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]">
                  <span>
                    Você está visualizando uma prévia de{' '}
                    <strong>{THEME_PRESETS[settingsDraft.themePreset]?.name}</strong>. Clique em{' '}
                    <strong>Aplicar Tema no Site</strong> para publicar no site ao vivo.
                  </span>
                  <button
                    type="button"
                    disabled={savingTheme}
                    onClick={() => handleApplyThemeNow()}
                    className="btn-pill-primary px-4 py-1.5 text-xs font-medium"
                  >
                    {savingTheme ? 'Salvando...' : 'Salvar agora'}
                  </button>
                </div>
              )}
            </div>

            {/* Broker Profile */}
            <div className="p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[var(--radius-card)] space-y-4">
              <h2 className="font-display text-lg font-semibold">Dados do Corretor & Contato</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Nome do Corretor *
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.brokerName}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, brokerName: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Nome Comercial no Topo *
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.commercialName}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, commercialName: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    CRECI
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.creci || ''}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, creci: e.target.value }))}
                    placeholder="Ex.: 000000-F"
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    WhatsApp (DDD + número)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.whatsapp || ''}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, whatsapp: e.target.value }))
                    }
                    placeholder="Ex.: 11999999999"
                    className="w-full px-3 py-2 text-sm font-mono-num bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    E-mail profissional
                  </label>
                  <input
                    type="email"
                    value={settingsDraft.email || ''}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Cidade Principal
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.city || ''}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, city: e.target.value }))}
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Regiões Atendidas
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.regions || ''}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, regions: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Instagram
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.instagramHandle || ''}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, instagramHandle: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  Biografia Curta
                </label>
                <textarea
                  rows={2}
                  value={settingsDraft.bio || ''}
                  onChange={(e) => setSettingsDraft((p) => ({ ...p, bio: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  História / Apresentação Institucional
                </label>
                <textarea
                  rows={4}
                  value={settingsDraft.story || ''}
                  onChange={(e) => setSettingsDraft((p) => ({ ...p, story: e.target.value }))}
                  className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Título do Banner Principal (Hero)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.heroTitle || ''}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, heroTitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Subtítulo do Banner Principal
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.heroSubtitle || ''}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, heroSubtitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[var(--radius-btn)]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="flex items-center gap-3 pr-2">
                  <BrandLogo
                    customLogoUrl={settingsDraft.logoUrl}
                    commercialName={settingsDraft.commercialName}
                    size="sm"
                    showSubtitle={false}
                  />
                  <label className="px-3.5 py-2 text-xs font-medium border border-[var(--border-hairline)] rounded-[var(--radius-btn)] cursor-pointer hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Atualizar Logotipo</span>
                    <input
                      type="file"
                      accept="image/png,image/webp,image/jpeg"
                      className="hidden"
                      onChange={(e) => handleUploadSettingImage(e.target.files?.[0], 'logoUrl')}
                    />
                  </label>
                </div>

                <label className="px-3.5 py-2 text-xs font-medium border border-[var(--border-hairline)] rounded-[var(--radius-btn)] cursor-pointer hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Atualizar Foto do Corretor</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleUploadSettingImage(e.target.files?.[0], 'brokerPhotoUrl')}
                  />
                </label>

                <label className="px-3.5 py-2 text-xs font-medium border border-[var(--border-hairline)] rounded-[var(--radius-btn)] cursor-pointer hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Atualizar Imagem do Banner</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleUploadSettingImage(e.target.files?.[0], 'heroImageUrl')}
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-6 py-3 text-sm font-medium bg-[var(--accent-primary)] text-[var(--accent-contrast)] rounded-[var(--radius-btn)] hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {savingSettings ? 'Salvando Configurações...' : 'Salvar Configurações do Site'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
};
