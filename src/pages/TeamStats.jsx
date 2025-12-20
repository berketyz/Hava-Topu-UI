import { useState } from 'react';
import { Tabs, Tab, Box, Typography, Paper, Container } from '@mui/material'; 
import StatsTable from '../components/StatsTable';
import { api } from '../api';
import HomeIcon from '@mui/icons-material/Home';
import FlightIcon from '@mui/icons-material/Flight';
import { useNavigate } from 'react-router-dom';

export default function TeamStats() {
    const [tab, setTab] = useState(0);
    const navigate = useNavigate();
    const pct = (value) => (value == null ? '-' : `${value}%`);

    const renderLogo = (params) => {
        if (!params.value) return null;
        return (
            <Box 
                onClick={(e) => { e.stopPropagation(); navigate(`/team/${params.value}`); }}
                sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', width: '100%', height: '100%', '&:hover': { color: 'primary.main', fontWeight: 'bold' } }}
            >
                <img src={`/logos/${params.value}.png`} alt={params.value} style={{ width: 30, height: 30, objectFit: 'contain' }} onError={(e) => { e.target.style.display = 'none'; }} />
                <span>{params.value}</span>
            </Box>
        );
    };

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
        { field: 'teamCode', headerName: 'Team', width: 110, pinnedLeft: true, renderCell: renderLogo },
        { field: 'gamesPlayed', headerName: 'GP', width: 65, type: 'number' },
        { field: 'ownPtsAvg', headerName: 'PTS', width: 75, type: 'number' },
        { field: 'ownFgmAvg', headerName: 'FGM', width: 70, type: 'number' },
        { field: 'ownFgaAvg', headerName: 'FGA', width: 70, type: 'number' },
        { field: 'ownFgPct', headerName: 'FG%', width: 75, type: 'number', valueFormatter: pct },
        { field: 'own3PmAvg', headerName: '3PM', width: 70, type: 'number' },
        { field: 'own3PaAvg', headerName: '3PA', width: 70, type: 'number' },
        { field: 'own3PPct', headerName: '3P%', width: 75, type: 'number', valueFormatter: pct },
        { field: 'own2PmAvg', headerName: '2PM', width: 70, type: 'number' },
        { field: 'own2PaAvg', headerName: '2PA', width: 70, type: 'number' },
        { field: 'own2PPct', headerName: '2P%', width: 75, type: 'number', valueFormatter: pct },
        { field: 'ownFtmAvg', headerName: 'FTM', width: 70, type: 'number' },
        { field: 'ownFtaAvg', headerName: 'FTA', width: 70, type: 'number' },
        { field: 'ownFtPct', headerName: 'FT%', width: 75, type: 'number', valueFormatter: pct },
        { field: 'ownAstAvg', headerName: 'AST', width: 70, type: 'number' },
        { field: 'ownStlAvg', headerName: 'STL', width: 70, type: 'number' },
        { field: 'ownBlkAvg', headerName: 'BLK', width: 70, type: 'number' },
        { field: 'ownTovAvg', headerName: 'TOV', width: 70, type: 'number' },
        { field: 'ownPfAvg', headerName: 'PF', width: 70, type: 'number' },
        { field: 'oppPtsAvg', headerName: 'Opp PTS', width: 85, type: 'number', headerClassName: 'def-header' },
        { field: 'oppFgmAvg', headerName: 'Opp FGM', width: 85, type: 'number', headerClassName: 'def-header' },
        { field: 'oppFgaAvg', headerName: 'Opp FGA', width: 85, type: 'number', headerClassName: 'def-header' },
        { field: 'oppFgPct', headerName: 'Opp FG%', width: 90, type: 'number', valueFormatter: pct, headerClassName: 'def-header' },
        { field: 'opp3PmAvg', headerName: 'Opp 3PM', width: 85, type: 'number', headerClassName: 'def-header' },
        { field: 'opp3PaAvg', headerName: 'Opp 3PA', width: 85, type: 'number', headerClassName: 'def-header' },
        { field: 'opp3PPct', headerName: 'Opp 3P%', width: 90, type: 'number', valueFormatter: pct, headerClassName: 'def-header' },
        { field: 'oppAstAvg', headerName: 'Opp AST', width: 85, type: 'number', headerClassName: 'def-header' },
        { field: 'oppStlAvg', headerName: 'Opp STL', width: 85, type: 'number', headerClassName: 'def-header' },
        { field: 'oppBlkAvg', headerName: 'Opp BLK', width: 85, type: 'number', headerClassName: 'def-header' },
        { field: 'oppTovAvg', headerName: 'Opp TOV', width: 85, type: 'number', headerClassName: 'def-header' },
        { field: 'oppPfAvg', headerName: 'Opp PF', width: 85, type: 'number', headerClassName: 'def-header' },
    ];

    const locCols = [{ field: 'location', headerName: 'Location', width: 120, renderCell: renderLocation }, ...allCols];

    return (

        <Container maxWidth={false} sx={{ mt: 4, mb: 4, px: { xs: 1, md: 3 } }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#1a237e' }}>
                Takım İstatistikleri
            </Typography>
            
            <Paper elevation={2}>
                <Tabs value={tab} onChange={(e, v) => setTab(v)} centered indicatorColor="primary" textColor="primary">
                    <Tab label="Genel" />
                    <Tab label="Konum" />
                    <Tab label="Son 5" />
                </Tabs>
            </Paper>

            <style>{` .def-header { background-color: #ffebee !important; } `}</style>

            <Box sx={{ mt: 3, width: '100%' }}>
                {tab === 0 && <StatsTable fetchFunction={api.getTeamOverall} columns={allCols} />}
                {tab === 1 && <StatsTable fetchFunction={api.getTeamLocation} columns={locCols} />}
                {tab === 2 && <StatsTable fetchFunction={api.getTeamLast5} columns={allCols} />}
            </Box>
        </Container>
    );
}