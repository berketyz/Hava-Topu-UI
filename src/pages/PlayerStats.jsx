import { useState } from 'react';
import { Tabs, Tab, Box, Typography, Paper, Container } from '@mui/material'; // Container eklendi
import StatsTable from '../components/StatsTable';
import { api } from '../api';
import HomeIcon from '@mui/icons-material/Home';
import FlightIcon from '@mui/icons-material/Flight';
import { useNavigate } from 'react-router-dom';

export default function PlayerStats() {
    const [tab, setTab] = useState(0);
    const navigate = useNavigate();
    const pct = (value) => (value == null ? '-' : `${value}%`);

    const renderTeamLogo = (params) => {
        if (!params.value) return null;
        return (
            <Box onClick={(e) => { e.stopPropagation(); navigate(`/team/${params.value}`); }} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', width: '100%', height: '100%', '&:hover': { opacity: 0.7 } }}>
                <img src={`/logos/${params.value}.png`} alt={params.value} style={{ width: 25, height: 25, objectFit: 'contain', marginRight: 5 }} onError={(e) => { e.target.style.display = 'none'; }} />
                {params.value}
            </Box>
        );
    };

    const renderPlayerLink = (params) => (
        <Box onClick={(e) => { e.stopPropagation(); navigate(`/player/${params.value}`); }} sx={{ cursor: 'pointer', fontWeight: 'bold', width: '100%', height: '100%', display: 'flex', alignItems: 'center', '&:hover': { color: 'primary.main', textDecoration: 'underline' } }}>
            {params.value}
        </Box>
    );

    const renderLocation = (params) => {
        const isHome = params.value === 'Home';
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: isHome ? 'primary.main' : 'text.secondary' }}>
                {isHome ? <HomeIcon fontSize="small" /> : <FlightIcon fontSize="small" sx={{ transform: 'rotate(45deg)' }} />}
                <span>{isHome ? 'Home' : 'Away'}</span>
            </Box>
        );
    };

    const allCols = [
        { field: 'playerName', headerName: 'Player', width: 180, pinnedLeft: true, renderCell: renderPlayerLink },
        { field: 'teamCode', headerName: 'Team', width: 90, renderCell: renderTeamLogo },
        { field: 'gamesPlayed', headerName: 'GP', width: 65, type: 'number' },
        { field: 'mpAvg', headerName: 'MIN', width: 75, type: 'number' },
        { field: 'ptsAvg', headerName: 'PTS', width: 75, type: 'number' },
        { field: 'fgmAvg', headerName: 'FGM', width: 70, type: 'number' },
        { field: 'fgaAvg', headerName: 'FGA', width: 70, type: 'number' },
        { field: 'fgPct', headerName: 'FG%', width: 70, type: 'number', valueFormatter: pct },
        { field: 'fg3mAvg', headerName: '3PM', width: 70, type: 'number' },
        { field: 'fg3aAvg', headerName: '3PA', width: 70, type: 'number' },
        { field: 'fg3Pct', headerName: '3P%', width: 70, type: 'number', valueFormatter: pct },
        { field: 'fg2mAvg', headerName: '2PM', width: 70, type: 'number' },
        { field: 'fg2aAvg', headerName: '2PA', width: 70, type: 'number' },
        { field: 'fg2Pct', headerName: '2P%', width: 70, type: 'number', valueFormatter: pct },
        { field: 'ftmAvg', headerName: 'FTM', width: 70, type: 'number' },
        { field: 'ftaAvg', headerName: 'FTA', width: 70, type: 'number' },
        { field: 'ftPct', headerName: 'FT%', width: 70, type: 'number', valueFormatter: pct },
        { field: 'orbAvg', headerName: 'ORB', width: 70, type: 'number' },
        { field: 'drbAvg', headerName: 'DRB', width: 70, type: 'number' },
        { field: 'trbAvg', headerName: 'REB', width: 70, type: 'number' },
        { field: 'astAvg', headerName: 'AST', width: 70, type: 'number' },
        { field: 'stlAvg', headerName: 'STL', width: 70, type: 'number' },
        { field: 'blkAvg', headerName: 'BLK', width: 70, type: 'number' },
        { field: 'tovAvg', headerName: 'TOV', width: 70, type: 'number' },
        { field: 'pfAvg', headerName: 'PF', width: 65, type: 'number' },
        { field: 'plusMinusAvg', headerName: '+/-', width: 70, type: 'number' },
        { field: 'tsPctAvg', headerName: 'TS%', width: 80, type: 'number', headerClassName: 'adv-header' },
        { field: 'efgPctAvg', headerName: 'eFG%', width: 80, type: 'number', headerClassName: 'adv-header' },
        { field: 'usgPctAvg', headerName: 'USG%', width: 80, type: 'number', headerClassName: 'adv-header' },
        { field: 'oRtgAvg', headerName: 'ORtg', width: 80, type: 'number', headerClassName: 'adv-header' },
        { field: 'dRtgAvg', headerName: 'DRtg', width: 80, type: 'number', headerClassName: 'adv-header' },
        { field: 'bpmAvg', headerName: 'BPM', width: 80, type: 'number', headerClassName: 'adv-header' },
    ];

    const colsLoc = [{ field: 'location', headerName: 'Loc', width: 90, renderCell: renderLocation }, ...allCols];
    const colsRole = [{ field: 'role', headerName: 'Role', width: 90 }, ...allCols];
    const colsDet = [{ field: 'location', headerName: 'Loc', width: 90, renderCell: renderLocation }, { field: 'role', headerName: 'Role', width: 90 }, ...allCols];

    return (

        <Container maxWidth={false} sx={{ mt: 4, mb: 4, px: { xs: 1, md: 3 } }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#d32f2f' }}>
                Oyuncu İstatistikleri
            </Typography>
            
            <Paper elevation={2}>
                <Tabs value={tab} onChange={(e, v) => setTab(v)} variant="standard" centered>
                    <Tab label="Genel" />
                    <Tab label="Konum" />
                    <Tab label="Rol" />
                    <Tab label="Konum/Rol" />
                    <Tab label="Son 5" />
                </Tabs>
            </Paper>

            <style>{` .adv-header { background-color: #e0f7fa !important; } `}</style>

            <Box sx={{ mt: 3, width: '100%' }}>
                {tab === 0 && <StatsTable fetchFunction={api.getPlayerOverall} columns={allCols} />}
                {tab === 1 && <StatsTable fetchFunction={api.getPlayerLocation} columns={colsLoc} />}
                {tab === 2 && <StatsTable fetchFunction={api.getPlayerRole} columns={colsRole} />}
                {tab === 3 && <StatsTable fetchFunction={api.getPlayerDetailed} columns={colsDet} />}
                {tab === 4 && <StatsTable fetchFunction={api.getPlayerLast5} columns={allCols} />}
            </Box>
        </Container>
    );
}