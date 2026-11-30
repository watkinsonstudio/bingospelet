import { useEffect, useRef } from 'react';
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

  if (!currentPlayerId) {
    return <LoginScreen />;
  }

  return (
    <div className="app-shell">
      <AppBar />
      <main className="app-main">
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
