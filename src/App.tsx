import { useEffect } from 'react';
import { HomePage } from './pages/HomePage';
import { AiOfficePage } from './pages/AiOfficePage';
import { RouterProvider } from './lib/RouterProvider';
import { useRouter } from './lib/useRouter';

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
    window.scrollTo(0, 0);
  }, [path]);

  if (path === '/ai-office') {
    return <AiOfficePage />;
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
