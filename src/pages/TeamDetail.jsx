
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Paper, Typography, Box, Grid, CircularProgress, Button, ToggleButton, ToggleButtonGroup, Divider, Chip } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { api } from '../api';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import NotesSection from '../components/NotesSection';

export default function TeamDetail() {
    const { teamCode } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [games, setGames] = useState([]);
    const [teamInfo, setTeamInfo] = useState(null); 
    const [teamOverall, setTeamOverall] = useState([]);
    const [teamLoc, setTeamLoc] = useState([]);
    const [teamLast5, setTeamLast5] = useState([]);
    const [playerMode, setPlayerMode] = useState('overall'); 
    const [allPlayersOverall, setAllPlayersOverall] = useState([]);
    const [allPlayersLoc, setAllPlayersLoc] = useState([]);
    const [allPlayersRole, setAllPlayersRole] = useState([]);
    const [allPlayersLast5, setAllPlayersLast5] = useState([]);


    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const resStandings = await api.getStandings();
                const allTeams = resStandings.data;
                let targetTeam = allTeams.find(t => t.teamCode === teamCode);
                if (targetTeam) {
                    const conferenceTeams = allTeams.filter(t => t.conference === targetTeam.conference).sort((a, b) => a.rank - b.rank);
                    const actualRank = conferenceTeams.findIndex(t => t.teamCode === teamCode) + 1;
                    targetTeam = { ...targetTeam, rank: actualRank };
                    setTeamInfo(targetTeam);
                }
                const resGames = await api.getTeamGames(teamCode); setGames(resGames.data);
                const resTeamOv = await api.getTeamOverall(); setTeamOverall(resTeamOv.data.filter(t => t.teamCode === teamCode));
                const resTeamLoc = await api.getTeamLocation(); setTeamLoc(resTeamLoc.data.filter(t => t.teamCode === teamCode));
                const resTeamL5 = await api.getTeamLast5(); setTeamLast5(resTeamL5.data.filter(t => t.teamCode === teamCode));
                const resPlOv = await api.getPlayerOverall(); setAllPlayersOverall(resPlOv.data.filter(p => p.teamCode === teamCode));
                const resPlLoc = await api.getPlayerLocation(); setAllPlayersLoc(resPlLoc.data.filter(p => p.teamCode === teamCode));
                const resPlRole = await api.getPlayerRole(); setAllPlayersRole(resPlRole.data.filter(p => p.teamCode === teamCode));
                const resPlL5 = await api.getPlayerLast5(); setAllPlayersLast5(resPlL5.data.filter(p => p.teamCode === teamCode));
            } catch (error) { console.error("Veri hatası", error); } finally { setLoading(false); }
        };
        fetchData();
    }, [teamCode]);

    const getPlayerRows = () => {
        switch (playerMode) {
            case 'overall': return allPlayersOverall;
            case 'location': return allPlayersLoc; 
            case 'role': return allPlayersRole;    
            case 'last5': return allPlayersLast5;
            default: return allPlayersOverall;
        }
    };

    const pct = (value) => (value == null ? '-' : `${value}%`);

    const teamCols = [
        { field: 'gamesPlayed', headerName: 'GP', width: 60 },
        { field: 'ownPtsAvg', headerName: 'PTS', width: 80 },
        { field: 'ownFgPct', headerName: 'FG%', width: 80, valueFormatter: pct },
        { field: 'own3PPct', headerName: '3P%', width: 80, valueFormatter: pct },
        { field: 'oppPtsAvg', headerName: 'Opp PTS', width: 90 },
    ];
    const teamColsLoc = [{ field: 'location', headerName: 'Loc', width: 80 }, ...teamCols];

    const getPlayerCols = () => {
        const base = [
            { field: 'playerName', headerName: 'Player', width: 180 },
            { field: 'gamesPlayed', headerName: 'GP', width: 60 },
            { field: 'mpAvg', headerName: 'MIN', width: 70 },
            { field: 'ptsAvg', headerName: 'PTS', width: 80 },
            { field: 'trbAvg', headerName: 'REB', width: 70 },
            { field: 'astAvg', headerName: 'AST', width: 70 },
            { field: 'fgPct', headerName: 'FG%', width: 70, valueFormatter: pct },
            { field: 'fg3Pct', headerName: '3P%', width: 70, valueFormatter: pct },
        ];
        if (playerMode === 'location') base.splice(1, 0, { field: 'location', headerName: 'Loc', width: 80 });
        if (playerMode === 'role') base.splice(1, 0, { field: 'role', headerName: 'Role', width: 80 });
        return base;
    };

    if (loading) return <Box sx={{ display:'flex', justifyContent:'center', mt:10 }}><CircularProgress /></Box>;

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 8 }}>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/teams')} sx={{ mb: 2 }}>Takımlara Dön</Button>

            <Paper elevation={3} sx={{ p: 4, mb: 4, display: 'flex', alignItems: 'center', gap: 4, borderRadius: 4, bgcolor: '#fff' }}>
                <img src={`/logos/${teamCode}.png`} alt={teamCode} style={{ width: 100, height: 100, objectFit: 'contain' }} onError={(e) => e.target.style.display='none'} />
                <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h2" fontWeight="900" color="#1a237e" sx={{ lineHeight: 1, mb: 1 }}>{teamCode}</Typography>
                    {teamInfo ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography variant="h4" fontWeight="bold" sx={{ color: '#333' }}>{teamInfo.wins} - {teamInfo.losses}</Typography>
                            <Divider orientation="vertical" flexItem sx={{ height: 30, alignSelf:'center' }} />
                            <Chip icon={<EmojiEventsIcon />} label={`${teamInfo.conference === 'East' ? 'Doğu' : 'Batı'} #${teamInfo.rank}`} color="primary" variant="outlined" sx={{ fontSize: '1rem', fontWeight: 'bold', px: 1, py: 2.5, borderRadius: 3 }} />
                        </Box>
                    ) : <Typography variant="h5" color="text.secondary">Sezon Verisi Yok</Typography>}
                </Box>
            </Paper>

            <Grid container spacing={4}>
                <Grid item xs={12} md={4}>
                    <Typography variant="h6" gutterBottom fontWeight="bold">SON MAÇLAR</Typography>
                    <Paper elevation={2} sx={{ maxHeight: 600, overflow: 'auto' }}>
                        {games.map(g => (
                            <Box key={g.id} onClick={() => navigate(`/game/${g.id}`)} sx={{ p: 2, borderBottom: '1px solid #eee', cursor: 'pointer', '&:hover': { bgcolor: '#f5f5f5' }, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="caption" sx={{ width: 80 }}>{new Date(g.gameDate).toLocaleDateString()}</Typography>
                                <Box sx={{ flex: 1, textAlign: 'center', fontWeight: 'bold' }}>
                                    <span style={{ color: g.homeTeamCode === teamCode ? (g.homeScore > g.awayScore ? 'green' : 'red') : (g.awayScore > g.homeScore ? 'green' : 'red') }}>
                                        {g.homeTeamCode === teamCode ? (g.homeScore > g.awayScore ? 'W' : 'L') : (g.awayScore > g.homeScore ? 'W' : 'L')}
                                    </span>
                                    <Typography variant="body2" component="span" sx={{ mx: 1, color:'#333' }}>vs {g.homeTeamCode === teamCode ? g.awayTeamCode : g.homeTeamCode}</Typography>
                                </Box>
                                <Typography variant="body2" fontWeight="bold">{g.homeScore}-{g.awayScore}</Typography>
                            </Box>
                        ))}
                    </Paper>
                </Grid>

                <Grid item xs={12} md={8}>
                    <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 2, color: '#1565c0' }}>SEZON GENELİ</Typography>
                    <Box sx={{ height: 120, width: '100%', mb: 3 }}><DataGrid rows={teamOverall} columns={teamCols} hideFooter density="compact" getRowId={r=>r.id} /></Box>

                    <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#1565c0' }}>İÇ SAHA / DEPLASMAN</Typography>
                    <Box sx={{ height: 160, width: '100%', mb: 3 }}><DataGrid rows={teamLoc} columns={teamColsLoc} hideFooter density="compact" getRowId={r=>r.id} /></Box>

                    <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#c62828' }}>SON 5 MAÇ ORTALAMASI</Typography>
                    <Box sx={{ height: 120, width: '100%', mb: 4 }}><DataGrid rows={teamLast5} columns={teamCols} hideFooter density="compact" getRowId={r=>r.id} /></Box>

                    <Divider sx={{ mb: 3 }} />

                    {/* BUTONLAR TÜRKÇELEŞTİRİLDİ */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
                        <Typography variant="h6" fontWeight="bold">OYUNCU İSTATİSTİKLERİ</Typography>
                        <ToggleButtonGroup color="primary" value={playerMode} exclusive onChange={(e, v) => v && setPlayerMode(v)} size="small">
                            <ToggleButton value="overall">GENEL</ToggleButton>
                            <ToggleButton value="location">KONUM</ToggleButton>
                            <ToggleButton value="role">ROL</ToggleButton>
                            <ToggleButton value="last5">SON 5</ToggleButton>
                        </ToggleButtonGroup>
                    </Box>

                    <Box sx={{ height: 600, width: '100%' }}>
                        <DataGrid rows={getPlayerRows()} columns={getPlayerCols()} hideFooter density="compact" getRowId={r=>r.id} initialState={{ sorting: { sortModel: [{ field: 'ptsAvg', sort: 'desc' }] } }} />
                    </Box>
                </Grid>
            </Grid>

            <NotesSection 
                noteType="Team" 
                referenceId={teamCode} 
                referenceName={teamInfo?.teamName || teamCode} 
            />
        </Container>
    );
}