import { useEffect, useLayoutEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { isChristmasSeason, SUMMER_BINGO } from './lib/today';
import { useBingo } from './state/BingoProvider';
import { AppBar } from './components/AppBar';
import { BottomNav } from './components/BottomNav';
import { LoginScreen } from './screens/LoginScreen';
import { ProtectNameScreen } from './screens/PinStep';
import { getPlayer } from './domain/selectors';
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

import { seasonNow, surfaceFor } from './lib/surface';

export default function App() {
  const { db, currentPlayerId, isCoach, needsPin } = useBingo();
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
    const root = document.documentElement;
    const season = seasonNow();
    root.dataset.theme = surface;
    if (season) root.dataset.season = season;
    else delete root.dataset.season;
    // Webbläsarens list får ytans grundton (papper, julnatt eller Arena-svart).
    const bar = surface === 'bruk' ? '#f3f0eb' : season ? '#0d1713' : '#131313';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar);
  }, [surface, pathname]);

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
    { dependencies: [pathname, currentPlayerId, needsPin] },
  );

  if (!currentPlayerId) {
    return BETA ? <BetaWelcome /> : <LoginScreen />;
  }

  // Inloggad på enheten men utan egen kod: välj en först (går inte att hoppa över).
  const me = needsPin ? getPlayer(db, currentPlayerId) : null;
  if (me) return <ProtectNameScreen key={me.id} player={me} />;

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
    // I julsäsongen ser spelare bara julkalendern: sommarbingons adresser
    // leder till kalendern. Coacher har bingons vyer kvar.
    const bingo = isCoach && SUMMER_BINGO;
    return (
      <div className="app-shell">
        <AppBar />
        <main className="app-main" ref={mainRef}>
          <Routes>
            <Route path="/advent" element={<AdventScreen />} />
            {bingo && <Route index element={<MyCardScreen />} />}
            {bingo && <Route path="/lag" element={<TeamCardScreen />} />}
            {bingo && <Route path="/topplista" element={<LeaderboardScreen />} />}
            {bingo && <Route path="/final" element={<FinalScreen />} />}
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
