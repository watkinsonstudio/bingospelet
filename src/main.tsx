import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter, MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { BETA } from './beta/config';
import App from './App';
import { BingoProvider } from './state/BingoProvider';
import './index.css';
import './styles/advent-calendar.css';
import './styles/advent-sheet.css';
import './styles/advent-tree.css';
import './styles/app-motion.css';
// Designsystemet Skultuna IS sist, så att dess form gäller över grundstilarna.
import './styles/skultuna-is.css';

// Standalone-/förhandsbyggen (t.ex. en enda HTML-fil utan server) använder
// HashRouter så att routing fungerar oavsett var filen ligger. Vanliga bygget
// (Vercel) använder BrowserRouter med rena URL:er.
// Betan delas som en enda sida (t.ex. inbäddad) och styr bara vyerna internt.
const BetaRouter = ({ children }: { children: ReactNode }) => (
  <MemoryRouter initialEntries={['/advent']}>{children}</MemoryRouter>
);
const Router = BETA ? BetaRouter : import.meta.env.VITE_HASH_ROUTER ? HashRouter : BrowserRouter;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <BingoProvider>
        <App />
      </BingoProvider>
    </Router>
  </StrictMode>,
);
