import React, { useEffect, useState } from 'react';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CinematicIntro } from './components/CinematicIntro';
import { ScrollProgressLine } from './components/MotionEffects';
import { FloatingAssistants } from './components/FloatingAssistants';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { LaunchDetailPage } from './pages/LaunchDetailPage';
import { AboutPage } from './pages/AboutPage';
import { LandingOfferPage } from './pages/LandingOfferPage';
import { AdminPage } from './pages/AdminPage';

function AppShell() {
  const [locationState, setLocationState] = useState<{ pathname: string; search: string }>(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
  }));
  const [introKey, setIntroKey] = useState(0);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.location.pathname.startsWith('/admin')) return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  });

  useEffect(() => {
    const onPop = () => {
      setLocationState({
        pathname: window.location.pathname,
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (target: string) => {
    if (target.startsWith('/#')) {
      const hashId = target.slice(2);
      if (locationState.pathname !== '/') {
        window.history.pushState({}, '', '/');
        setLocationState({ pathname: '/', search: '' });
        window.setTimeout(() => {
          document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    const [pathPart, queryPart] = target.split('?');
    const search = queryPart ? `?${queryPart}` : '';
    window.history.pushState({}, '', target);
    setLocationState({ pathname: pathPart || '/', search });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const { pathname, search } = locationState;

  let pageView: React.ReactNode;
  if (pathname === '/lancamentos') {
    pageView = <CatalogPage initialQuery={search} onNavigate={navigate} />;
  } else if (pathname.startsWith('/lancamento/')) {
    const slug = pathname.replace('/lancamento/', '').split('/')[0];
    pageView = <LaunchDetailPage slug={slug} onNavigate={navigate} />;
  } else if (pathname.startsWith('/oferta/')) {
    const slug = pathname.replace('/oferta/', '').split('/')[0];
    pageView = <LandingOfferPage slug={slug} onNavigate={navigate} />;
  } else if (pathname === '/sobre') {
    pageView = <AboutPage />;
  } else if (pathname === '/admin') {
    pageView = <AdminPage onNavigate={navigate} />;
  } else {
    pageView = <HomePage onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {showIntro && (
        <CinematicIntro key={introKey} onComplete={() => setShowIntro(false)} />
      )}
      <ScrollProgressLine />
      <Navbar currentPath={pathname} onNavigate={navigate} />
      <div className="flex-1 min-w-0 w-full">{pageView}</div>
      <Footer
        onNavigate={navigate}
        onReplayIntro={() => {
          setIntroKey((k) => k + 1);
          setShowIntro(true);
        }}
      />
      {!showIntro && !pathname.startsWith('/admin') && (
        <FloatingAssistants onNavigate={navigate} currentPath={pathname} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </ErrorBoundary>
  );
}
