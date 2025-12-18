import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import AdminDashboard from './pages/AdminDashboard';
import TeamStats from './pages/TeamStats';
import PlayerStats from './pages/PlayerStats';
import Standings from './pages/Standings';
import Results from './pages/Results';
import GameDetail from './pages/GameDetail';
import Teams from './pages/Teams';           
import TeamDetail from './pages/TeamDetail'; 
import PlayerDetail from './pages/PlayerDetail';
import Login from './pages/Login';
import Notes from './pages/Notes';

function App() {
  return (
    <AuthProvider>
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

          <Route path="/player/:playerName" element={<PlayerDetail />} />

          {/* AUTHENTICATION */}
          <Route path="/login" element={<Login />} />

          {/* NOTES */}
          <Route path="/notes" element={<Notes />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;