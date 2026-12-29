import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider, testConnection } from '../lib/firebase';
import {
  DEFAULT_TENANT_FALLBACK,
  DEFAULT_TENANT_ID,
  type TenantConfig,
  type Launch,
  type Testimonial,
} from '../types/domain';
import {
  fetchTenantConfig,
  ensureTenantDocument,
  fetchPublishedLaunches,
  fetchAdminLaunches,
  fetchPublishedTestimonials,
} from '../lib/firestoreService';
import { buildDemoLaunches } from '../data/demoLaunches';
import {
  applyTenantTheme,
  applyInitialThemeHint,
  persistThemeHint,
} from '../lib/themes';

interface AppContextValue {
  tenantId: string;
  tenantConfig: TenantConfig;
  isTenantPersisted: boolean;
  launches: Launch[];
  realLaunches: Launch[];
  isShowingDemoLaunches: boolean;
  setHasAnyRealLaunch: (hasReal: boolean) => void;
  testimonials: Testimonial[];
  loadingPublic: boolean;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  reloadAuthUser: () => Promise<void>;
  logout: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  setTenantConfigLocal: (cfg: TenantConfig) => void;
  setTenantId: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const SUPER_ADMIN_EMAILS = new Set(['nonhu2490@gmail.com', 'admin@x.com']);

function isSuperAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return SUPER_ADMIN_EMAILS.has(email.trim().toLowerCase());
}

function isAuthorizedAccount(firebaseUser: User | null): boolean {
  if (!firebaseUser) return false;
  const email = (firebaseUser.email || '').trim().toLowerCase();
  if (email === 'admin@x.com') {
    return (
      Boolean(firebaseUser.emailVerified) ||
      firebaseUser.providerData.some((p) => p.providerId === 'password')
    );
  }
  return Boolean(firebaseUser.emailVerified);
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tenantId, setTenantId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const paramTenant = params.get('tenant');
    return paramTenant && /^[a-zA-Z0-9_-]{2,64}$/.test(paramTenant)
      ? paramTenant
      : DEFAULT_TENANT_ID;
  });
  const [tenantConfig, setTenantConfig] = useState<TenantConfig>(DEFAULT_TENANT_FALLBACK);
  const [isTenantPersisted, setIsTenantPersisted] = useState(false);
  const [realLaunches, setRealLaunches] = useState<Launch[]>([]);
  const [hasAnyRealLaunch, setHasAnyRealLaunch] = useState(false);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const loadPublicData = useCallback(async (targetTenantId: string) => {
    setLoadingPublic(true);
    try {
      const [cfg, launchList, testimonialList] = await Promise.all([
        fetchTenantConfig(targetTenantId).catch(() => null),
        fetchPublishedLaunches(targetTenantId).catch(() => []),
        fetchPublishedTestimonials(targetTenantId).catch(() => []),
      ]);

      if (cfg) {
        setTenantConfig(cfg);
        setIsTenantPersisted(true);
        applyTenantTheme(cfg);
        persistThemeHint(cfg.themePreset);
      } else {
        const fallback = { ...DEFAULT_TENANT_FALLBACK, tenantId: targetTenantId };
        setTenantConfig(fallback);
        setIsTenantPersisted(false);
        applyTenantTheme(fallback);
      }
      setRealLaunches(launchList);
      setHasAnyRealLaunch((prev) => (launchList.length > 0 ? true : prev));
      setTestimonials(testimonialList);
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    applyInitialThemeHint();
    setHasAnyRealLaunch(false);
    testConnection();
    loadPublicData(tenantId);
  }, [tenantId, loadPublicData]);

  const syncVerifiedAdminTenant = useCallback(
    async (firebaseUser: User | null) => {
      if (
        firebaseUser &&
        isAuthorizedAccount(firebaseUser) &&
        isSuperAdminEmail(firebaseUser.email) &&
        firebaseUser.email
      ) {
        try {
          const ensured = await ensureTenantDocument(
            tenantId,
            firebaseUser.uid,
            firebaseUser.email,
          );
          setTenantConfig(ensured);
          setIsTenantPersisted(true);
          applyTenantTheme(ensured);
          persistThemeHint(ensured.themePreset);
        } catch {
          // Handled inside handleFirestoreError
        }
      }
    },
    [tenantId],
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      await syncVerifiedAdminTenant(firebaseUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, [syncVerifiedAdminTenant]);

  const isAdmin = Boolean(
    user &&
      isAuthorizedAccount(user) &&
      (isSuperAdminEmail(user.email) ||
        (tenantConfig.ownerUid && tenantConfig.ownerUid === user.uid)),
  );

  // If the signed-in admin already created a real launch as draft (unpublished),
  // hide the demonstration properties across refreshes too.
  useEffect(() => {
    if (!isAdmin || loadingPublic || realLaunches.length > 0) return;
    let active = true;
    fetchAdminLaunches(tenantId)
      .then((adminList) => {
        if (active) setHasAnyRealLaunch(adminList.length > 0);
      })
      .catch(() => {
        // Ignore silent check errors
      });
    return () => {
      active = false;
    };
  }, [isAdmin, loadingPublic, realLaunches.length, tenantId]);

  const demoLaunches = useMemo(() => buildDemoLaunches(tenantId), [tenantId]);
  const isShowingDemoLaunches =
    !loadingPublic && realLaunches.length === 0 && !hasAnyRealLaunch;
  const launches =
    realLaunches.length > 0
      ? realLaunches
      : isShowingDemoLaunches
        ? demoLaunches
        : [];

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(
      auth,
      email.trim().toLowerCase(),
      password,
    );
    await cred.user.getIdToken(false);
    setUser(cred.user);
    setAuthReady(true);
    await syncVerifiedAdminTenant(cred.user);
  };

  const reloadAuthUser = async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    const refreshed = auth.currentUser;
    setUser(refreshed ? ({ ...refreshed } as User) : null);
    await syncVerifiedAdminTenant(refreshed);
  };

  const logout = async () => {
    await signOut(auth);
    setHasAnyRealLaunch(false);
  };

  const refreshPublicData = async () => {
    await loadPublicData(tenantId);
  };

  const setTenantConfigLocal = useCallback((cfg: TenantConfig) => {
    setTenantConfig(cfg);
    setIsTenantPersisted(true);
    applyTenantTheme(cfg);
    persistThemeHint(cfg.themePreset);
  }, []);

  return (
    <AppContext.Provider
      value={{
        tenantId,
        tenantConfig,
        isTenantPersisted,
        launches,
        realLaunches,
        isShowingDemoLaunches,
        setHasAnyRealLaunch,
        testimonials,
        loadingPublic,
        user,
        authReady,
        isAdmin,
        signInWithGoogle,
        signInWithEmail,
        reloadAuthUser,
        logout,
        refreshPublicData,
        setTenantConfigLocal,
        setTenantId,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext deve ser usado dentro de AppProvider');
  return ctx;
}
