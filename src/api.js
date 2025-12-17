import axios from 'axios';

const API_URL = 'http://localhost:5095/api/Nba'; // Portu kontrol et (5095 mi 5000 mi?)

export const api = {
    // İşlem Butonları
    scrapeMonths: (year, months) => axios.post(`${API_URL}/scrape-multiple-months`, { year, months }),
    scrapeBios: () => axios.post(`${API_URL}/scrape-player-bios`),
    scrapeStandings: (year) => axios.post(`${API_URL}/scrape-standings?year=${year}`),
    calculateStats: () => axios.post(`${API_URL}/calculate-performance`),
    syncHistory: () => axios.post(`${API_URL}/sync-history-players`),

    // Veri Çekme (Tablolar İçin)
    getTeamOverall: () => axios.get(`${API_URL}/teams/overall`),
    getTeamLocation: () => axios.get(`${API_URL}/teams/location`),
    getTeamLast5: () => axios.get(`${API_URL}/teams/last5`),
    
    getPlayerOverall: () => axios.get(`${API_URL}/players/overall`),
    getPlayerLocation: () => axios.get(`${API_URL}/players/location`),
    getPlayerRole: () => axios.get(`${API_URL}/players/role`),
    getPlayerDetailed: () => axios.get(`${API_URL}/players/detailed`),
    getPlayerLast5: () => axios.get(`${API_URL}/players/last5`),
    
    getStandings: () => axios.get(`${API_URL}/standings`),

    // --- MAÇ SONUÇLARI ---
    getGames: () => axios.get(`${API_URL}/games`),
    getGameDetails: (gameId) => axios.get(`${API_URL}/games/${gameId}`),

    // --- TAKIM DETAY ---
    getTeamGames: (teamCode) => axios.get(`${API_URL}/games/team/${teamCode}`),

    getPlayerGames: (playerName) => axios.get(`${API_URL}/games/player/${playerName}`),
    getPlayerBio: (playerName) => axios.get(`${API_URL}/player/bio/${playerName}`),
};