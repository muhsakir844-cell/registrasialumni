import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { QrShareModal } from './components/QrShareModal';
import { HomePage } from './pages/HomePage';
import { RegisterPage } from './pages/RegisterPage';
import { DirectoryPage } from './pages/DirectoryPage';
import { DetailPage } from './pages/DetailPage';
import { AdminPage } from './pages/AdminPage';
import { testConnection } from './lib/firebase';
import type { AppRoute } from './types/alumni';

function parseRouteFromUrl(): AppRoute {
  const params = new URLSearchParams(window.location.search);
  const page = params.get('page');
  const id = params.get('id');

  if (page === 'registrasi' || page === 'register') return { page: 'register' };
  if (page === 'direktori' || page === 'directory') return { page: 'directory' };
  if (page === 'profil' && id && /^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
    return { page: 'detail', id };
  }
  if (page === 'admin') return { page: 'admin' };
  return { page: 'home' };
}

function routeToUrl(route: AppRoute): string {
  const url = new URL(window.location.href);
  url.search = '';
  if (route.page === 'register') url.searchParams.set('page', 'registrasi');
  else if (route.page === 'directory') url.searchParams.set('page', 'direktori');
  else if (route.page === 'detail') {
    url.searchParams.set('page', 'profil');
    url.searchParams.set('id', route.id);
  } else if (route.page === 'admin') url.searchParams.set('page', 'admin');
  return url.pathname + url.search;
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromUrl());
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    void testConnection();
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(parseRouteFromUrl());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    window.history.pushState(null, '', routeToUrl(nextRoute));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#14201B]">
        <Navbar route={route} onNavigate={navigate} />

        <main className="flex-1">
          {route.page === 'home' && (
            <HomePage onNavigate={navigate} onOpenQr={() => setQrOpen(true)} />
          )}
          {route.page === 'register' && (
            <RegisterPage onNavigate={navigate} onOpenQr={() => setQrOpen(true)} />
          )}
          {route.page === 'directory' && <DirectoryPage onNavigate={navigate} />}
          {route.page === 'detail' && (
            <DetailPage alumniId={route.id} onNavigate={navigate} />
          )}
          {route.page === 'admin' && <AdminPage />}
        </main>

        <Footer onNavigate={navigate} onOpenQr={() => setQrOpen(true)} />
        <QrShareModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />
      </div>
    </ErrorBoundary>
  );
}
