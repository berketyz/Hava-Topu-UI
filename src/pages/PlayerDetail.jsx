import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Paper, Typography, Box, Grid, CircularProgress, Button, ToggleButton, ToggleButtonGroup, Divider, Chip, Avatar } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { api } from '../api';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import NotesSection from '../components/NotesSection';

export default function PlayerDetail() {
    const { playerName } = useParams();
    const navigate = useNavigate();
    
    const [loading, setLoading] = useState(true);
    const [bio, setBio] = useState(null);
    const [gameLogs, setGameLogs] = useState([]);
    
    const [statsMode, setStatsMode] = useState('overall'); 
    const [statsOverall, setStatsOverall] = useState([]);
    const [statsLoc, setStatsLoc] = useState([]);
    const [statsRole, setStatsRole] = useState([]);
    const [statsLast5, setStatsLast5] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const resBio = await api.getPlayerBio(playerName); setBio(resBio.data);
                const resGames = await api.getPlayerGames(playerName); setGameLogs(resGames.data);
                const resOv = await api.getPlayerOverall(); setStatsOverall(resOv.data.filter(p => p.playerName === playerName));
                const resLoc = await api.getPlayerLocation(); setStatsLoc(resLoc.data.filter(p => p.playerName === playerName));
                const resRole = await api.getPlayerRole(); setStatsRole(resRole.data.filter(p => p.playerName === playerName));
                const resL5 = await api.getPlayerLast5(); setStatsLast5(resL5.data.filter(p => p.playerName === playerName));
            } catch (error) { console.error("Veri hatası", error); } finally { setLoading(false); }
        };
        fetchData();
    }, [playerName]);

    const getTableRows = () => {
        switch (statsMode) {
            case 'overall': return statsOverall;
            case 'location': return statsLoc;
            case 'role': return statsRole;
            case 'last5': return statsLast5;
            default: return statsOverall;
        }
    };

    // --- DÜZELTME: UNDEFINED HATASI ÇÖZÜMÜ ---
    const pct = (value) => (value == null ? '-' : `${value}%`);
    
    const statsCols = [
        { field: 'gamesPlayed', headerName: 'GP', width: 60 },
        { field: 'mpAvg', headerName: 'MIN', width: 70 },
        { field: 'ptsAvg', headerName: 'PTS', width: 80, headerClassName: 'highlight-header' },
        { field: 'trbAvg', headerName: 'REB', width: 70 },
        { field: 'astAvg', headerName: 'AST', width: 70 },
        { field: 'stlAvg', headerName: 'STL', width: 70 },
        { field: 'blkAvg', headerName: 'BLK', width: 70 },
        { field: 'fgPct', headerName: 'FG%', width: 70, valueFormatter: pct },
        { field: 'fg3Pct', headerName: '3P%', width: 70, valueFormatter: pct },
        { field: 'ftPct', headerName: 'FT%', width: 70, valueFormatter: pct },
        { field: 'usgPctAvg', headerName: 'USG%', width: 80 },
    ];

    if (statsMode === 'location') statsCols.unshift({ field: 'location', headerName: 'Loc', width: 90 });
    if (statsMode === 'role') statsCols.unshift({ field: 'role', headerName: 'Role', width: 90 });

    const logCols = [
        { field: 'gameId', headerName: 'Match Info', width: 150, valueGetter: (params) => {
            const parts = params.split('_'); return parts.length > 1 ? parts[1].replace('vs', ' vs ') : params;
        }},
        { field: 'pts', headerName: 'PTS', width: 60, headerClassName: 'highlight-header' },
        { field: 'trb', headerName: 'REB', width: 60 },
        { field: 'ast', headerName: 'AST', width: 60 },
        { field: 'mp', headerName: 'MIN', width: 60 },
        { field: 'fgm', headerName: 'FGM', width: 60 },
        { field: 'fga', headerName: 'FGA', width: 60 },
        { field: 'plusMinus', headerName: '+/-', width: 60 },
    ];

    if (loading) return <Box sx={{ display:'flex', justifyContent:'center', mt:10 }}><CircularProgress /></Box>;
    if (!statsOverall.length && !bio) return <Typography align="center" mt={10}>Oyuncu bulunamadı.</Typography>;

    const currentTeam = bio?.currentTeamCode || statsOverall[0]?.teamCode || 'NBA';
    const position = bio?.position || '-';
    
    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 8 }}>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>Geri Dön</Button>

            <Paper elevation={3} sx={{ p: 4, mb: 4, borderRadius: 4, background: 'linear-gradient(135deg, #fff 0%, #f5f5f5 100%)', display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                <Box sx={{ position: 'relative' }}>
                    <img src={`/logos/${currentTeam}.png`} alt={currentTeam} style={{ width: 80, height: 80, opacity: 0.2, position: 'absolute', top: -10, left: -10 }} onError={(e)=>e.target.style.display='none'} />
                    <Avatar sx={{ width: 100, height: 100, bgcolor: '#1a237e', fontSize: '2.5rem', fontWeight: 'bold' }}>{playerName.split(' ').map(n=>n[0]).join('')}</Avatar>
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h3" fontWeight="900" color="#1a237e" sx={{ lineHeight: 1, mb: 1 }}>{playerName}</Typography>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Chip label={currentTeam} color="primary" sx={{ fontWeight: 'bold' }} onClick={() => navigate(`/team/${currentTeam}`)} clickable />
                        <Typography variant="h6" color="text.secondary">#{bio?.jerseyNumber || '00'} | {position}</Typography>
                        <Divider orientation="vertical" flexItem />
                        <Typography variant="body1">Boy: {bio?.height || '-'} | Kilo: {bio?.weight || '-'}</Typography>
                    </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 3, textAlign: 'center' }}>
                    <Box><Typography variant="caption" color="text.secondary" fontWeight="bold">PTS</Typography><Typography variant="h4" fontWeight="bold" color="primary">{statsOverall[0]?.ptsAvg || '-'}</Typography></Box>
                    <Box><Typography variant="caption" color="text.secondary" fontWeight="bold">REB</Typography><Typography variant="h4" fontWeight="bold" color="#333">{statsOverall[0]?.trbAvg || '-'}</Typography></Box>
                    <Box><Typography variant="caption" color="text.secondary" fontWeight="bold">AST</Typography><Typography variant="h4" fontWeight="bold" color="#333">{statsOverall[0]?.astAvg || '-'}</Typography></Box>
                </Box>
            </Paper>

            <Grid container spacing={4}>
                <Grid item xs={12} md={5}>
                    <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ color: '#333' }}>SON MAÇ PERFORMANSLARI</Typography>
                    <Paper elevation={2} sx={{ height: 600, width: '100%' }}>
                        <DataGrid rows={gameLogs} columns={logCols} hideFooter density="compact" getRowId={(row) => row.id} sx={{ '& .highlight-header': { bgcolor: '#e3f2fd' }, border: 'none' }} />
                    </Paper>
                </Grid>

                <Grid item xs={12} md={7}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h6" fontWeight="bold">DETAYLI ANALİZ</Typography>
                        <ToggleButtonGroup color="primary" value={statsMode} exclusive onChange={(e, v) => v && setStatsMode(v)} size="small">
                            <ToggleButton value="overall">Genel</ToggleButton>
                            <ToggleButton value="location">Konum</ToggleButton>
                            <ToggleButton value="role">Rol</ToggleButton>
                            <ToggleButton value="last5">Son 5</ToggleButton>
                        </ToggleButtonGroup>
                    </Box>
                    <Paper elevation={2} sx={{ height: 600, width: '100%' }}>
                        <DataGrid rows={getTableRows()} columns={statsCols} hideFooter density="compact" getRowId={(r) => r.id} sx={{ border: 'none', '& .highlight-header': { bgcolor: '#e3f2fd' } }} />
                    </Paper>
                </Grid>
            </Grid>

            <NotesSection 
                noteType="Player" 
                referenceId={playerName} 
                referenceName={playerName} 
            />
        </Container>
    );
}