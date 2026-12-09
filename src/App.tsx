import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { CommandPalette } from './components/ui/CommandPalette';

const StudioPage = lazy(() =>
  import('./pages/StudioPage').then((m) => ({ default: m.StudioPage }))
);

function StudioFallback() {
  return (
    <div className="flex h-screen items-center justify-center bg-[#08090A] font-mono text-[12px] text-[#8A8F98]">
      Loading AlgoTrace Studio…
    </div>
  );
}

export function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<LandingPage onOpenPalette={() => setPaletteOpen(true)} />}
        />
        <Route path="/studio" element={<Navigate to="/studio/quick-sort" replace />} />
        <Route
          path="/studio/:moduleId"
          element={
            <Suspense fallback={<StudioFallback />}>
              <StudioPage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </BrowserRouter>
  );
}

export default App;
