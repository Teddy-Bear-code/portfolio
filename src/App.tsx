import { lazy, Suspense, useEffect } from 'react';
import { HomePage } from './pages/HomePage';
import { AiOfficePage } from './pages/AiOfficePage';
import { RouterProvider } from './lib/RouterProvider';
import { useRouter } from './lib/useRouter';
import { navigate } from './lib/navigate';
import { savedView, supports3D } from './lib/viewMode';

// 3D 的程式和模型只有切到 3D 版才下載
const StudioPage = lazy(() => import('./pages/StudioPage'));

// 第一次打開首頁時，回到上次選的版本；帶錨點的連結照常開一般版
if (window.location.pathname === '/' && !window.location.hash && savedView() === '3d' && supports3D()) {
  window.history.replaceState({}, '', '/3d');
}

function AppRoutes() {
  const { path } = useRouter();

  useEffect(() => {
    if (path === '/') {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        requestAnimationFrame(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
        });
        return;
      }
    }
    // 這台裝置跑不動 3D，網址也一起回到一般版
    if (path === '/3d' && !supports3D()) navigate('/');
    window.scrollTo(0, 0);
  }, [path]);

  if (path === '/ai-office') {
    return <AiOfficePage />;
  }

  if (path === '/3d' && supports3D()) {
    return (
      <Suspense fallback={<div style={{ position: 'fixed', inset: 0, background: '#CFE2F7' }} />}>
        <StudioPage />
      </Suspense>
    );
  }

  return <HomePage />;
}

function App() {
  return (
    <RouterProvider>
      <AppRoutes />
    </RouterProvider>
  );
}

export default App;
