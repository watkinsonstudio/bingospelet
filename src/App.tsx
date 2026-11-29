import { Navigate, Route, Routes } from 'react-router-dom';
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

export default function App() {
  const { currentPlayerId, isCoach } = useBingo();

  if (!currentPlayerId) {
    return BETA ? <BetaWelcome /> : <LoginScreen />;
  }

  if (BETA) {
    // Testversionen visar bara julkalendern, feedback och tränarvyn.
    return (
      <div className="app-shell">
        <AppBar />
        <main className="app-main">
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
