import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5095/api';
const NBA_API_URL = `${API_URL}/Nba`;
const AUTH_API_URL = `${API_URL}/Auth`;
const NOTES_API_URL = `${API_URL}/Notes`;

// Create axios instance with interceptors for auth
const axiosInstance = axios.create();

axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const api = {
    // İşlem Butonları
    scrapeMonths: (year, months) => axios.post(`${NBA_API_URL}/scrape-multiple-months`, { year, months }),
    scrapeBios: () => axios.post(`${NBA_API_URL}/scrape-player-bios`),
    scrapeStandings: (year) => axios.post(`${NBA_API_URL}/scrape-standings?year=${year}`),
    calculateStats: () => axios.post(`${NBA_API_URL}/calculate-performance`),
    syncHistory: () => axios.post(`${NBA_API_URL}/sync-history-players`),

    // Veri Çekme (Tablolar İçin)
    getTeamOverall: () => axios.get(`${NBA_API_URL}/teams/overall`),
    getTeamLocation: () => axios.get(`${NBA_API_URL}/teams/location`),
    getTeamLast5: () => axios.get(`${NBA_API_URL}/teams/last5`),
    
    getPlayerOverall: () => axios.get(`${NBA_API_URL}/players/overall`),
    getPlayerLocation: () => axios.get(`${NBA_API_URL}/players/location`),
    getPlayerRole: () => axios.get(`${NBA_API_URL}/players/role`),
    getPlayerDetailed: () => axios.get(`${NBA_API_URL}/players/detailed`),
    getPlayerLast5: () => axios.get(`${NBA_API_URL}/players/last5`),
    
    getStandings: () => axios.get(`${NBA_API_URL}/standings`),

    // --- MAÇ SONUÇLARI ---
    getGames: () => axios.get(`${NBA_API_URL}/games`),
    getGameDetails: (gameId) => axios.get(`${NBA_API_URL}/games/${gameId}`),

    // --- TAKIM DETAY ---
    getTeamGames: (teamCode) => axios.get(`${NBA_API_URL}/games/team/${teamCode}`),

    getPlayerGames: (playerName) => axios.get(`${NBA_API_URL}/games/player/${playerName}`),
    getPlayerBio: (playerName) => axios.get(`${NBA_API_URL}/player/bio/${playerName}`),

    // --- AUTHENTICATION ---
    register: (data) => axios.post(`${AUTH_API_URL}/register`, data),
    login: (data) => axios.post(`${AUTH_API_URL}/login`, data),

    // --- NOTES ---
    getAllNotes: () => axiosInstance.get(`${NOTES_API_URL}`),
    getNotesByReference: (noteType, referenceId) => axiosInstance.get(`${NOTES_API_URL}/by-reference/${noteType}/${referenceId}`),
    createNote: (data) => axiosInstance.post(`${NOTES_API_URL}`, data),
    updateNote: (id, data) => axiosInstance.put(`${NOTES_API_URL}/${id}`, data),
    updateNotePosition: (id, positionX, positionY) => axiosInstance.put(`${NOTES_API_URL}/${id}/position`, { positionX, positionY }),
    deleteNote: (id) => axiosInstance.delete(`${NOTES_API_URL}/${id}`),
};