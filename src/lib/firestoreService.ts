import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  TenantConfig,
  Launch,
  LandingPage,
  Lead,
  Testimonial,
  AnalyticsEvent,
  LeadStatus,
} from '../types/domain';
import { DEFAULT_TENANT_FALLBACK, slugify } from '../types/domain';

function sanitizeStr(val: string | undefined, maxLen: number): string {
  if (!val) return '';
  return val.trim().slice(0, maxLen);
}

function buildLaunchPayload(
  input: Partial<Launch>,
  tenantId: string,
  ownerUid: string,
  isCreate: boolean,
): Record<string, unknown> {
  const title = sanitizeStr(input.title, 160) || 'Novo Lançamento';
  const slug = slugify(input.slug || title);
  const payload: Record<string, unknown> = {
    tenantId,
    ownerUid,
    slug,
    code: sanitizeStr(input.code, 40),
    title,
    developer: sanitizeStr(input.developer, 120),
    status: input.status || 'lancamento',
    category: input.category || 'apartamento',
    priceMin: typeof input.priceMin === 'number' && !Number.isNaN(input.priceMin) ? input.priceMin : 0,
    priceMax: typeof input.priceMax === 'number' && !Number.isNaN(input.priceMax) ? input.priceMax : 0,
    priceLabel: sanitizeStr(input.priceLabel, 120),
    mcmvEligible: Boolean(input.mcmvEligible),
    fgtsAccepted: Boolean(input.fgtsAccepted),
    entryFacilitated: Boolean(input.entryFacilitated),
    deliveryForecast: sanitizeStr(input.deliveryForecast, 80),
    city: sanitizeStr(input.city, 120),
    neighborhood: sanitizeStr(input.neighborhood, 120),
    address: sanitizeStr(input.address, 250),
    showMap: Boolean(input.showMap),
    areaMin: typeof input.areaMin === 'number' && !Number.isNaN(input.areaMin) ? input.areaMin : 0,
    areaMax: typeof input.areaMax === 'number' && !Number.isNaN(input.areaMax) ? input.areaMax : 0,
    bedrooms: typeof input.bedrooms === 'number' && !Number.isNaN(input.bedrooms) ? Math.floor(input.bedrooms) : 0,
    suites: typeof input.suites === 'number' && !Number.isNaN(input.suites) ? Math.floor(input.suites) : 0,
    bathrooms: typeof input.bathrooms === 'number' && !Number.isNaN(input.bathrooms) ? Math.floor(input.bathrooms) : 0,
    parkingSpots: typeof input.parkingSpots === 'number' && !Number.isNaN(input.parkingSpots) ? Math.floor(input.parkingSpots) : 0,
    description: sanitizeStr(input.description, 6000),
    commercialCopy: sanitizeStr(input.commercialCopy, 6000),
    mcmvConditions: sanitizeStr(input.mcmvConditions, 2000),
    differentials: Array.isArray(input.differentials)
      ? input.differentials.map((d) => sanitizeStr(d, 200)).filter(Boolean).slice(0, 25)
      : [],
    mediaGallery: Array.isArray(input.mediaGallery)
      ? input.mediaGallery
          .filter((m) => m && typeof m.url === 'string' && m.url.trim())
          .slice(0, 30)
          .map((m, idx) => ({
            url: sanitizeStr(m.url, 1000),
            roomLabel: sanitizeStr(m.roomLabel, 80),
            caption: sanitizeStr(m.caption, 240),
            enhancementTip: sanitizeStr(m.enhancementTip, 240),
            isFloorPlan: Boolean(m.isFloorPlan),
            priorityOrder: typeof m.priorityOrder === 'number' ? m.priorityOrder : idx + 1,
          }))
      : [],
    floorPlans: Array.isArray(input.floorPlans)
      ? input.floorPlans
          .filter((m) => m && typeof m.url === 'string' && m.url.trim())
          .slice(0, 15)
          .map((m) => ({
            url: sanitizeStr(m.url, 1000),
            roomLabel: sanitizeStr(m.roomLabel || 'Planta', 80),
            caption: sanitizeStr(m.caption, 240),
            isFloorPlan: true,
          }))
      : [],
    videoUrl: sanitizeStr(input.videoUrl, 1000),
    tourScript: Array.isArray(input.tourScript)
      ? input.tourScript.slice(0, 20).map((s) => ({
          imageIndex: typeof s.imageIndex === 'number' ? s.imageIndex : 0,
          sceneTitle: sanitizeStr(s.sceneTitle, 120),
          narration: sanitizeStr(s.narration, 1000) || 'Conheça este ambiente planejado para o seu conforto.',
          cameraMotion: sanitizeStr(s.cameraMotion, 60),
        }))
      : [],
    seoTitle: sanitizeStr(input.seoTitle, 120),
    seoDescription: sanitizeStr(input.seoDescription, 300),
    published: Boolean(input.published),
    featured: Boolean(input.featured),
    updatedAt: serverTimestamp(),
  };

  if (isCreate) {
    payload.createdAt = serverTimestamp();
  }
  return payload;
}

function normalizeLegacyCopy(cfg: TenantConfig): TenantConfig {
  const replaceExact = (
    value: string | undefined,
    legacy: string[],
    next: string | undefined,
  ) => (value && legacy.includes(value.trim()) ? next : value);

  const legacyPhotos = new Set([
    '/src/assets/images/broker_gabilins_portrait_1798486332594.jpg',
    '/corretora-thirzar.jpg',
    '/corretor-abelardo.png',
    '/corretor-abelardo.jpg',
    '/corretora-dilciane.png',
    '/src/assets/images/corretora_editorial_bg_1795725925535.jpg',
  ]);
  const nextBrokerPhoto =
    !cfg.brokerPhotoUrl || legacyPhotos.has(cfg.brokerPhotoUrl.trim())
      ? DEFAULT_TENANT_FALLBACK.brokerPhotoUrl
      : cfg.brokerPhotoUrl;

  const isLegacySp =
    cfg.creci?.trim() === '172083-F' ||
    (cfg.whatsapp || '').replace(/\D/g, '') === '11989558276' ||
    (cfg.email || '').toLowerCase().includes('glinsconsultoriaimobiliaria');

  return {
    ...cfg,
    brokerName: isLegacySp ? DEFAULT_TENANT_FALLBACK.brokerName : cfg.brokerName,
    commercialName: isLegacySp ? DEFAULT_TENANT_FALLBACK.commercialName : cfg.commercialName,
    creci: isLegacySp ? DEFAULT_TENANT_FALLBACK.creci : cfg.creci,
    whatsapp: isLegacySp ? DEFAULT_TENANT_FALLBACK.whatsapp : cfg.whatsapp,
    phone: isLegacySp ? DEFAULT_TENANT_FALLBACK.phone : cfg.phone,
    email: isLegacySp ? '' : cfg.email,
    domain: isLegacySp || !cfg.domain ? DEFAULT_TENANT_FALLBACK.domain : cfg.domain,
    city: isLegacySp ? DEFAULT_TENANT_FALLBACK.city : cfg.city,
    regions: isLegacySp ? DEFAULT_TENANT_FALLBACK.regions : cfg.regions,
    brokerPhotoUrl: nextBrokerPhoto,
    bio: isLegacySp
      ? DEFAULT_TENANT_FALLBACK.bio
      : replaceExact(
          cfg.bio,
          [
            'Assessoria imobiliária e curadoria estratégica de lançamentos residenciais com atendimento direto, transparente e personalizado.',
          ],
          DEFAULT_TENANT_FALLBACK.bio,
        ),
    story: isLegacySp ? DEFAULT_TENANT_FALLBACK.story : cfg.story,
    heroTitle: isLegacySp
      ? DEFAULT_TENANT_FALLBACK.heroTitle
      : replaceExact(
          cfg.heroTitle,
          [
            'Curadoria imobiliária e lançamentos selecionados com segurança e estratégia.',
          ],
          DEFAULT_TENANT_FALLBACK.heroTitle,
        ),
    heroSubtitle: isLegacySp
      ? DEFAULT_TENANT_FALLBACK.heroSubtitle
      : replaceExact(
          cfg.heroSubtitle,
          [
            'Atendimento consultivo direto com Abelardo Ferrari (@corretor.abelardoferrari). Planejamento financeiro claro, curadoria selecionada e acompanhamento completo até as chaves.',
          ],
          DEFAULT_TENANT_FALLBACK.heroSubtitle,
        ),
  };
}

export async function fetchTenantConfig(tenantId: string): Promise<TenantConfig | null> {
  const path = `tenants/${tenantId}`;
  try {
    const snap = await getDoc(doc(db, 'tenants', tenantId));
    if (!snap.exists()) return null;
    return normalizeLegacyCopy(snap.data() as TenantConfig);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function ensureTenantDocument(
  tenantId: string,
  ownerUid: string,
  ownerEmail: string,
): Promise<TenantConfig> {
  const path = `tenants/${tenantId}`;
  try {
    const ref = doc(db, 'tenants', tenantId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return normalizeLegacyCopy(snap.data() as TenantConfig);
    }
    const newConfig: Record<string, unknown> = {
      ...DEFAULT_TENANT_FALLBACK,
      tenantId,
      ownerUid,
      ownerEmail: sanitizeStr(ownerEmail, 200),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newConfig);
    const created = await getDoc(ref);
    return (created.data() as TenantConfig) || { ...DEFAULT_TENANT_FALLBACK, tenantId, ownerUid, ownerEmail };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveTenantConfig(
  tenantId: string,
  ownerUid: string,
  updates: Partial<TenantConfig>,
): Promise<void> {
  const path = `tenants/${tenantId}`;
  try {
    const ref = doc(db, 'tenants', tenantId);
    const existing = await getDoc(ref);
    const sanitized: Record<string, unknown> = {
      ownerEmail: sanitizeStr(updates.ownerEmail, 200),
      brokerName: sanitizeStr(updates.brokerName, 120) || 'Gabriela Lins',
      commercialName: sanitizeStr(updates.commercialName, 120) || 'Gabriela Lins · RE/MAX Prospera',
      instagramHandle: sanitizeStr(updates.instagramHandle, 80),
      instagramUrl: sanitizeStr(updates.instagramUrl, 300),
      creci: sanitizeStr(updates.creci, 60),
      bio: sanitizeStr(updates.bio, 1000),
      story: sanitizeStr(updates.story, 5000),
      whatsapp: sanitizeStr(updates.whatsapp, 30),
      phone: sanitizeStr(updates.phone, 30),
      email: sanitizeStr(updates.email, 200),
      city: sanitizeStr(updates.city, 120),
      regions: sanitizeStr(updates.regions, 500),
      domain: sanitizeStr(updates.domain, 200),
      logoUrl: sanitizeStr(updates.logoUrl, 1000),
      brokerPhotoUrl: sanitizeStr(updates.brokerPhotoUrl, 1000),
      heroTitle: sanitizeStr(updates.heroTitle, 200),
      heroSubtitle: sanitizeStr(updates.heroSubtitle, 500),
      heroImageUrl: sanitizeStr(updates.heroImageUrl, 1000),
      themePreset: updates.themePreset || 'minimalista_premium',
      accentColor: sanitizeStr(updates.accentColor, 20),
      primaryColor: sanitizeStr(updates.primaryColor, 20),
      backgroundColor: sanitizeStr(updates.backgroundColor, 20),
      fontDisplay: sanitizeStr(updates.fontDisplay, 80),
      fontBody: sanitizeStr(updates.fontBody, 80),
      lgpdNotice: sanitizeStr(updates.lgpdNotice, 1000),
      updatedAt: serverTimestamp(),
    };

    if (!existing.exists()) {
      await setDoc(ref, {
        ...sanitized,
        tenantId,
        ownerUid,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, sanitized);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchPublishedLaunches(tenantId: string): Promise<Launch[]> {
  const path = 'launches';
  try {
    const q = query(
      collection(db, 'launches'),
      where('tenantId', '==', tenantId),
      where('published', '==', true),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Launch, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAdminLaunches(tenantId: string): Promise<Launch[]> {
  const path = 'launches';
  try {
    const q = query(
      collection(db, 'launches'),
      where('tenantId', '==', tenantId),
      limit(200),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Launch, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchLaunchBySlug(
  tenantId: string,
  slug: string,
  allowDraft = false,
): Promise<Launch | null> {
  const path = 'launches';
  try {
    const q = allowDraft
      ? query(
          collection(db, 'launches'),
          where('tenantId', '==', tenantId),
          where('slug', '==', slug),
          limit(1),
        )
      : query(
          collection(db, 'launches'),
          where('tenantId', '==', tenantId),
          where('slug', '==', slug),
          where('published', '==', true),
          limit(1),
        );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...(d.data() as Omit<Launch, 'id'>) };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function createLaunch(
  tenantId: string,
  ownerUid: string,
  input: Partial<Launch>,
): Promise<string> {
  const path = 'launches';
  try {
    const payload = buildLaunchPayload(input, tenantId, ownerUid, true);
    const ref = await addDoc(collection(db, 'launches'), payload);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateLaunch(
  launchId: string,
  tenantId: string,
  ownerUid: string,
  input: Partial<Launch>,
): Promise<void> {
  const path = `launches/${launchId}`;
  try {
    const payload = buildLaunchPayload(input, tenantId, ownerUid, false);
    delete payload.tenantId;
    delete payload.ownerUid;
    await updateDoc(doc(db, 'launches', launchId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeLaunch(launchId: string): Promise<void> {
  const path = `launches/${launchId}`;
  try {
    await deleteDoc(doc(db, 'launches', launchId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchLandingPageBySlug(
  tenantId: string,
  slug: string,
  allowDraft = false,
): Promise<LandingPage | null> {
  const path = 'landingPages';
  try {
    const q = allowDraft
      ? query(
          collection(db, 'landingPages'),
          where('tenantId', '==', tenantId),
          where('slug', '==', slug),
          limit(1),
        )
      : query(
          collection(db, 'landingPages'),
          where('tenantId', '==', tenantId),
          where('slug', '==', slug),
          where('published', '==', true),
          limit(1),
        );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...(d.data() as Omit<LandingPage, 'id'>) };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function fetchAdminLandingPages(tenantId: string): Promise<LandingPage[]> {
  const path = 'landingPages';
  try {
    const q = query(
      collection(db, 'landingPages'),
      where('tenantId', '==', tenantId),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LandingPage, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createLandingPage(
  tenantId: string,
  ownerUid: string,
  input: Partial<LandingPage>,
): Promise<string> {
  const path = 'landingPages';
  try {
    const title = sanitizeStr(input.title, 160) || 'Oferta Especial';
    const payload = {
      tenantId,
      ownerUid,
      launchId: sanitizeStr(input.launchId, 128),
      slug: slugify(input.slug || title),
      title,
      headline: sanitizeStr(input.headline, 240) || title,
      subheadline: sanitizeStr(input.subheadline, 500),
      ctaText: sanitizeStr(input.ctaText, 80) || 'Quero Simular Condições',
      highlights: Array.isArray(input.highlights)
        ? input.highlights.map((h) => sanitizeStr(h, 200)).filter(Boolean).slice(0, 12)
        : [],
      seoTitle: sanitizeStr(input.seoTitle, 120),
      seoDescription: sanitizeStr(input.seoDescription, 300),
      published: Boolean(input.published),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, 'landingPages'), payload);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateLandingPage(
  landingId: string,
  input: Partial<LandingPage>,
): Promise<void> {
  const path = `landingPages/${landingId}`;
  try {
    const title = sanitizeStr(input.title, 160) || 'Oferta Especial';
    await updateDoc(doc(db, 'landingPages', landingId), {
      slug: slugify(input.slug || title),
      title,
      headline: sanitizeStr(input.headline, 240) || title,
      subheadline: sanitizeStr(input.subheadline, 500),
      ctaText: sanitizeStr(input.ctaText, 80) || 'Quero Simular Condições',
      highlights: Array.isArray(input.highlights)
        ? input.highlights.map((h) => sanitizeStr(h, 200)).filter(Boolean).slice(0, 12)
        : [],
      seoTitle: sanitizeStr(input.seoTitle, 120),
      seoDescription: sanitizeStr(input.seoDescription, 300),
      published: Boolean(input.published),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeLandingPage(landingId: string): Promise<void> {
  const path = `landingPages/${landingId}`;
  try {
    await deleteDoc(doc(db, 'landingPages', landingId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function submitPublicLead(
  tenantId: string,
  tenantOwnerUid: string,
  input: {
    launchId?: string;
    launchTitle?: string;
    landingPageId?: string;
    name: string;
    phone: string;
    email?: string;
    monthlyIncome?: number;
    fgtsAmount?: number;
    interestType: Lead['interestType'];
    message?: string;
    lgpdConsent: boolean;
    sourcePath?: string;
  },
): Promise<string> {
  const path = 'leads';
  try {
    const payload: Record<string, unknown> = {
      tenantId,
      tenantOwnerUid,
      launchId: sanitizeStr(input.launchId, 128),
      launchTitle: sanitizeStr(input.launchTitle, 160),
      landingPageId: sanitizeStr(input.landingPageId, 128),
      name: sanitizeStr(input.name, 120),
      phone: sanitizeStr(input.phone, 30),
      email: sanitizeStr(input.email, 200),
      interestType: input.interestType,
      message: sanitizeStr(input.message, 2000),
      lgpdConsent: Boolean(input.lgpdConsent),
      status: 'novo',
      sourcePath: sanitizeStr(input.sourcePath, 200),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (typeof input.monthlyIncome === 'number' && !Number.isNaN(input.monthlyIncome)) {
      payload.monthlyIncome = input.monthlyIncome;
    }
    if (typeof input.fgtsAmount === 'number' && !Number.isNaN(input.fgtsAmount)) {
      payload.fgtsAmount = input.fgtsAmount;
    }
    const ref = await addDoc(collection(db, 'leads'), payload);
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeAdminLeads(
  tenantId: string,
  onData: (leads: Lead[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const path = 'leads';
  const q = query(
    collection(db, 'leads'),
    where('tenantId', '==', tenantId),
    limit(200),
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Lead, 'id'>) }));
      onData(items);
    },
    (err) => {
      console.error('Firestore leads listener error:', { path, err });
      onError?.(err);
    },
  );
}

export async function updateLeadStatus(
  leadId: string,
  status: LeadStatus,
  message?: string,
): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    const updates: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (typeof message === 'string') {
      updates.message = sanitizeStr(message, 2000);
    }
    await updateDoc(doc(db, 'leads', leadId), updates);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeLead(leadId: string): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    await deleteDoc(doc(db, 'leads', leadId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchPublishedTestimonials(tenantId: string): Promise<Testimonial[]> {
  const path = 'testimonials';
  try {
    const q = query(
      collection(db, 'testimonials'),
      where('tenantId', '==', tenantId),
      where('published', '==', true),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAdminTestimonials(tenantId: string): Promise<Testimonial[]> {
  const path = 'testimonials';
  try {
    const q = query(
      collection(db, 'testimonials'),
      where('tenantId', '==', tenantId),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createTestimonial(
  tenantId: string,
  ownerUid: string,
  input: { clientName: string; context?: string; quote: string; published: boolean },
): Promise<string> {
  const path = 'testimonials';
  try {
    const ref = await addDoc(collection(db, 'testimonials'), {
      tenantId,
      ownerUid,
      clientName: sanitizeStr(input.clientName, 120),
      context: sanitizeStr(input.context, 160),
      quote: sanitizeStr(input.quote, 1000),
      published: Boolean(input.published),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function removeTestimonial(testimonialId: string): Promise<void> {
  const path = `testimonials/${testimonialId}`;
  try {
    await deleteDoc(doc(db, 'testimonials', testimonialId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function trackAnalyticsEvent(
  tenantId: string,
  tenantOwnerUid: string,
  eventType: AnalyticsEvent['eventType'],
  targetId: string,
): Promise<void> {
  if (!tenantOwnerUid || !targetId) return;
  const path = 'analyticsEvents';
  try {
    await addDoc(collection(db, 'analyticsEvents'), {
      tenantId,
      tenantOwnerUid,
      eventType,
      targetId: sanitizeStr(targetId, 128),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Analytics failure should never block user navigation
  }
}

export async function fetchAdminAnalytics(tenantId: string): Promise<AnalyticsEvent[]> {
  const path = 'analyticsEvents';
  try {
    const q = query(
      collection(db, 'analyticsEvents'),
      where('tenantId', '==', tenantId),
      orderBy('createdAt', 'desc'),
      limit(300),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnalyticsEvent, 'id'>) }));
  } catch {
    // Index may not exist yet for composite orderBy; fall back cleanly without orderBy
    try {
      const qFallback = query(
        collection(db, 'analyticsEvents'),
        where('tenantId', '==', tenantId),
        limit(300),
      );
      const snap = await getDocs(qFallback);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnalyticsEvent, 'id'>) }));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  }
}

export async function fetchLaunchById(launchId: string): Promise<Launch | null> {
  const path = `launches/${launchId}`;
  try {
    const snap = await getDoc(doc(db, 'launches', launchId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Launch, 'id'>) };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}
