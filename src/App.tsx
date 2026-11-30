import { useEffect, useLayoutEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { isChristmasSeason } from './lib/today';
import { useBingo } from './state/BingoProvider';
import { AppBar } from './components/AppBar';
import { BottomNav } from './components/BottomNav';
import { LoginScreen } from './screens/LoginScreen';
import { MyCardScreen } from './screens/MyCardScreen';
import { TeamCardScreen } from './screens/TeamCardScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { FinalScreen } from './screens/FinalScreen';
import { CoachScreen } from './screens/CoachScreen';
import { AdventScreen } from './screens/AdventScreen';
import { BETA } from './beta/config';
import { BetaWelcome } from './beta/BetaWelcome';
import { FeedbackScreen } from './beta/FeedbackScreen';
import { EASE, gsap, prefersReducedMotion, useGSAP } from './motion/gsap';

/**
 * Designsystemet Skultuna IS: fliken bestämmer ytan. Arena (mörk, mässing) för
 * kalendern, laget och bingon; Bruk (papper) för tränarvyn och "Tyck till".
 * Ytan sätts på <html>, så att även ark och firanden följer med.
 */
function surfaceFor(pathname: string, loggedIn: boolean): 'arena' | 'bruk' {
  if (!loggedIn) return 'arena';
  return pathname.startsWith('/coach') || pathname.startsWith('/tyck-till') ? 'bruk' : 'arena';
}

export default function App() {
  const { currentPlayerId, isCoach } = useBingo();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // I december (fram till trettondedag jul) öppnas appen på julkalendern i
  // stället för sommarbingons bricka – en gång per inloggning/start.
  const landed = useRef(false);
  useEffect(() => {
    if (!currentPlayerId) {
      landed.current = false;
      return;
    }
    if (landed.current) return;
    landed.current = true;
    if (pathname === '/' && isChristmasSeason()) navigate('/advent', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPlayerId]);

  // Ny flik: börja högst upp på sidan.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const surface = surfaceFor(pathname, Boolean(currentPlayerId));
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = surface;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', surface === 'bruk' ? '#f3f0eb' : '#131313');
  }, [surface]);

  // Kort, diskret övergång när fliken byts (och när appen öppnas efter
  // inloggningen). Inline-stilen städas bort efteråt, eftersom en kvarlämnad
  // transform på <main> skulle flytta ark och dialoger som ligger med
  // position: fixed inne i vyerna.
  const mainRef = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (!mainRef.current || prefersReducedMotion()) return;
      gsap.fromTo(
        mainRef.current,
        { autoAlpha: 0, y: 10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.3,
          ease: EASE.out,
          overwrite: true,
          clearProps: 'opacity,visibility,transform',
        },
      );
    },
    { dependencies: [pathname, currentPlayerId] },
  );

  if (!currentPlayerId) {
    return BETA ? <BetaWelcome /> : <LoginScreen />;
  }

  if (BETA) {
    // Testversionen visar bara julkalendern, feedback och tränarvyn.
    return (
      <div className="app-shell">
        <AppBar />
        <main className="app-main" ref={mainRef}>
          <Routes>
            <Route path="/advent" element={<AdventScreen />} />
            <Route path="/tyck-till" element={<FeedbackScreen />} />
            <Route path="/coach" element={isCoach ? <CoachScreen /> : <Navigate to="/advent" replace />} />
            <Route path="*" element={<Navigate to="/advent" replace />} />
          </Routes>
        </main>
        <BottomNav />
      </div>
    );
  }

  if (isChristmasSeason()) {
    // I julsäsongen visas bara julkalendern och coachvyn. Sommarbingons vyer
    // är dolda och deras adresser leder till kalendern.
    return (
      <div className="app-shell">
        <AppBar />
        <main className="app-main" ref={mainRef}>
          <Routes>
            <Route path="/advent" element={<AdventScreen />} />
            <Route path="/coach" element={isCoach ? <CoachScreen /> : <Navigate to="/advent" replace />} />
            <Route path="*" element={<Navigate to="/advent" replace />} />
          </Routes>
        </main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <AppBar />
      <main className="app-main" ref={mainRef}>
        <Routes>
          <Route index element={<MyCardScreen />} />
          <Route path="/lag" element={<TeamCardScreen />} />
          <Route path="/topplista" element={<LeaderboardScreen />} />
          <Route path="/final" element={<FinalScreen />} />
          <Route path="/advent" element={<AdventScreen />} />
          <Route path="/coach" element={isCoach ? <CoachScreen /> : <Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  );
}
