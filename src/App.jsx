import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import AdminDashboard from './pages/AdminDashboard';
import TeamStats from './pages/TeamStats';
import PlayerStats from './pages/PlayerStats';
import Standings from './pages/Standings';
import Results from './pages/Results';
import GameDetail from './pages/GameDetail';
import Teams from './pages/Teams';           // <-- BU EKLENDİ
import TeamDetail from './pages/TeamDetail'; // <-- BU EKLENDİ
import PlayerDetail from './pages/PlayerDetail';

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<AdminDashboard />} />
        
        {/* İSTATİSTİK TABLOLARI */}
        <Route path="/stats-teams" element={<TeamStats />} />
        <Route path="/stats-players" element={<PlayerStats />} />
        <Route path="/standings" element={<Standings />} />
        
        {/* MAÇ SONUÇLARI */}
        <Route path="/results" element={<Results />} />
        <Route path="/game/:gameId" element={<GameDetail />} />
        
        {/* TAKIM PROFİLLERİ (YENİ) */}
        <Route path="/teams" element={<Teams />} />
        <Route path="/team/:teamCode" element={<TeamDetail />} />

        <Route path="/player/:playerName" element={<PlayerDetail />} /> {/* <-- YENİ ROTA */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;