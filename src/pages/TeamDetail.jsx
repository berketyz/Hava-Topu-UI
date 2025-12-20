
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
        { field: 'gamesPlayed', headerName: 'GP', width: 65 },
        { field: 'ownPtsAvg', headerName: 'PTS', width: 75 },
        { field: 'ownFgmAvg', headerName: 'FGM', width: 70 },
        { field: 'ownFgaAvg', headerName: 'FGA', width: 70 },
        { field: 'ownFgPct', headerName: 'FG%', width: 75, valueFormatter: pct },
        { field: 'own3PmAvg', headerName: '3PM', width: 70 },
        { field: 'own3PaAvg', headerName: '3PA', width: 70 },
        { field: 'own3PPct', headerName: '3P%', width: 75, valueFormatter: pct },
        { field: 'own2PmAvg', headerName: '2PM', width: 70 },
        { field: 'own2PaAvg', headerName: '2PA', width: 70 },
        { field: 'own2PPct', headerName: '2P%', width: 75, valueFormatter: pct },
        { field: 'ownFtmAvg', headerName: 'FTM', width: 70 },
        { field: 'ownFtaAvg', headerName: 'FTA', width: 70 },
        { field: 'ownFtPct', headerName: 'FT%', width: 75, valueFormatter: pct },
        { field: 'ownAstAvg', headerName: 'AST', width: 70 },
        { field: 'ownStlAvg', headerName: 'STL', width: 70 },
        { field: 'ownBlkAvg', headerName: 'BLK', width: 70 },
        { field: 'ownTovAvg', headerName: 'TOV', width: 70 },
        { field: 'ownPfAvg', headerName: 'PF', width: 70 },
        { field: 'oppPtsAvg', headerName: 'Opp PTS', width: 85, headerClassName: 'def-header' },
        { field: 'oppFgmAvg', headerName: 'Opp FGM', width: 85, headerClassName: 'def-header' },
        { field: 'oppFgaAvg', headerName: 'Opp FGA', width: 85, headerClassName: 'def-header' },
        { field: 'oppFgPct', headerName: 'Opp FG%', width: 90, valueFormatter: pct, headerClassName: 'def-header' },
        { field: 'opp3PmAvg', headerName: 'Opp 3PM', width: 85, headerClassName: 'def-header' },
        { field: 'opp3PaAvg', headerName: 'Opp 3PA', width: 85, headerClassName: 'def-header' },
        { field: 'opp3PPct', headerName: 'Opp 3P%', width: 90, valueFormatter: pct, headerClassName: 'def-header' },
        { field: 'oppAstAvg', headerName: 'Opp AST', width: 85, headerClassName: 'def-header' },
        { field: 'oppStlAvg', headerName: 'Opp STL', width: 85, headerClassName: 'def-header' },
        { field: 'oppBlkAvg', headerName: 'Opp BLK', width: 85, headerClassName: 'def-header' },
        { field: 'oppTovAvg', headerName: 'Opp TOV', width: 85, headerClassName: 'def-header' },
        { field: 'oppPfAvg', headerName: 'Opp PF', width: 85, headerClassName: 'def-header' },
    ];
    const teamColsLoc = [{ field: 'location', headerName: 'Loc', width: 80 }, ...teamCols];

    const getPlayerCols = () => {
        const base = [
            { field: 'playerName', headerName: 'Player', width: 180, renderCell: (params) => (
                <Box onClick={(e) => { e.stopPropagation(); navigate(`/player/${params.value}`); }} sx={{ cursor: 'pointer', fontWeight: 'bold', width:'100%', height:'100%', display:'flex', alignItems:'center', '&:hover': { color: 'primary.main', textDecoration: 'underline' } }}>
                    {params.value}
                </Box>
            )},
            { field: 'gamesPlayed', headerName: 'GP', width: 65 },
            { field: 'mpAvg', headerName: 'MIN', width: 75 },
            { field: 'ptsAvg', headerName: 'PTS', width: 75 },
            { field: 'fgmAvg', headerName: 'FGM', width: 70 },
            { field: 'fgaAvg', headerName: 'FGA', width: 70 },
            { field: 'fgPct', headerName: 'FG%', width: 70, valueFormatter: pct },
            { field: 'fg3mAvg', headerName: '3PM', width: 70 },
            { field: 'fg3aAvg', headerName: '3PA', width: 70 },
            { field: 'fg3Pct', headerName: '3P%', width: 70, valueFormatter: pct },
            { field: 'fg2mAvg', headerName: '2PM', width: 70 },
            { field: 'fg2aAvg', headerName: '2PA', width: 70 },
            { field: 'fg2Pct', headerName: '2P%', width: 70, valueFormatter: pct },
            { field: 'ftmAvg', headerName: 'FTM', width: 70 },
            { field: 'ftaAvg', headerName: 'FTA', width: 70 },
            { field: 'ftPct', headerName: 'FT%', width: 70, valueFormatter: pct },
            { field: 'orbAvg', headerName: 'ORB', width: 70 },
            { field: 'drbAvg', headerName: 'DRB', width: 70 },
            { field: 'trbAvg', headerName: 'REB', width: 70 },
            { field: 'astAvg', headerName: 'AST', width: 70 },
            { field: 'stlAvg', headerName: 'STL', width: 70 },
            { field: 'blkAvg', headerName: 'BLK', width: 70 },
            { field: 'tovAvg', headerName: 'TOV', width: 70 },
            { field: 'pfAvg', headerName: 'PF', width: 65 },
            { field: 'plusMinusAvg', headerName: '+/-', width: 70 },
            { field: 'tsPctAvg', headerName: 'TS%', width: 75, headerClassName: 'adv-header' },
            { field: 'efgPctAvg', headerName: 'eFG%', width: 75, headerClassName: 'adv-header' },
            { field: 'usgPctAvg', headerName: 'USG%', width: 75, headerClassName: 'adv-header' },
            { field: 'oRtgAvg', headerName: 'ORtg', width: 75, headerClassName: 'adv-header' },
            { field: 'dRtgAvg', headerName: 'DRtg', width: 75, headerClassName: 'adv-header' },
            { field: 'bpmAvg', headerName: 'BPM', width: 75, headerClassName: 'adv-header' },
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
                <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom fontWeight="bold" sx={{ mb: 2 }}>SON MAÇLAR</Typography>
                    <Grid container spacing={3}>
                        {(() => {
                            // Group games by month
                            const gamesByMonth = {};
                            games.forEach(g => {
                                const date = new Date(g.gameDate);
                                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                                if (!gamesByMonth[monthKey]) {
                                    gamesByMonth[monthKey] = [];
                                }
                                gamesByMonth[monthKey].push(g);
                            });
                            
                            // Get last 3 months
                            const sortedMonths = Object.keys(gamesByMonth).sort().reverse().slice(0, 3);
                            
                            return sortedMonths.map((monthKey) => {
                                const monthGames = gamesByMonth[monthKey];
                                const date = new Date(monthKey + '-01');
                                const monthName = date.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
                                
                                return (
                                    <Grid item xs={12} md={4} key={monthKey}>
                                        <Paper elevation={2} sx={{ borderRadius: 2, overflow: 'hidden' }}>
                                            <Box sx={{ bgcolor: '#1a237e', p: 1.5, textAlign: 'center' }}>
                                                <Typography variant="subtitle1" fontWeight="bold" sx={{ color: 'white' }}>
                                                    {monthName.toUpperCase()}
                                                </Typography>
                                            </Box>
                                            <Box sx={{ maxHeight: 500, overflow: 'auto' }}>
                                                {monthGames.map((g, idx) => {
                                                    const isHome = g.homeTeamCode === teamCode;
                                                    const opponent = isHome ? g.awayTeamCode : g.homeTeamCode;
                                                    const ourScore = isHome ? g.homeScore : g.awayScore;
                                                    const oppScore = isHome ? g.awayScore : g.homeScore;
                                                    const isWin = ourScore > oppScore;
                                                    const gameDate = new Date(g.gameDate);
                                                    
                                                    return (
                                                        <Box 
                                                            key={g.id} 
                                                            onClick={() => navigate(`/game/${g.id}`)} 
                                                            sx={{ 
                                                                p: 1.5, 
                                                                borderBottom: idx < monthGames.length - 1 ? '1px solid #e0e0e0' : 'none',
                                                                cursor: 'pointer', 
                                                                '&:hover': { bgcolor: '#f5f5f5' },
                                                                display: 'grid',
                                                                gridTemplateColumns: '40px 1fr auto',
                                                                gap: 1.5,
                                                                alignItems: 'center'
                                                            }}
                                                        >
                                                            <Chip 
                                                                label={isWin ? 'W' : 'L'} 
                                                                size="small" 
                                                                color={isWin ? 'success' : 'error'}
                                                                sx={{ fontWeight: 'bold', width: 32, height: 32 }}
                                                            />
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                <img 
                                                                    src={`/logos/${opponent}.png`} 
                                                                    alt={opponent} 
                                                                    style={{ width: 24, height: 24, objectFit: 'contain' }} 
                                                                    onError={(e) => e.target.style.display='none'} 
                                                                />
                                                                <Box>
                                                                    <Typography variant="body2" fontWeight="bold">{opponent}</Typography>
                                                                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                                                        {gameDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                                                                    </Typography>
                                                                </Box>
                                                            </Box>
                                                            <Typography variant="h6" fontWeight="bold" sx={{ color: isWin ? 'success.main' : 'error.main' }}>
                                                                {ourScore}-{oppScore}
                                                            </Typography>
                                                        </Box>
                                                    );
                                                })}
                                            </Box>
                                        </Paper>
                                    </Grid>
                                );
                            });
                        })()}
                    </Grid>
                </Grid>

                <Grid item xs={12} md={8}>
                    <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 2, color: '#1565c0' }}>SEZON GENELİ</Typography>
                    <Box sx={{ height: 180, width: '100%', mb: 3 }}><DataGrid rows={teamOverall} columns={teamCols} hideFooter density="compact" getRowId={r=>r.id} sx={{ '& .def-header': { bgcolor: '#ffebee' } }} /></Box>

                    <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#1565c0' }}>İÇ SAHA / DEPLASMAN</Typography>
                    <Box sx={{ height: 220, width: '100%', mb: 3 }}><DataGrid rows={teamLoc} columns={teamColsLoc} hideFooter density="compact" getRowId={r=>r.id} sx={{ '& .def-header': { bgcolor: '#ffebee' } }} /></Box>

                    <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#c62828' }}>SON 5 MAÇ ORTALAMASI</Typography>
                    <Box sx={{ height: 180, width: '100%', mb: 4 }}><DataGrid rows={teamLast5} columns={teamCols} hideFooter density="compact" getRowId={r=>r.id} sx={{ '& .def-header': { bgcolor: '#ffebee' } }} /></Box>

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
                        <DataGrid rows={getPlayerRows()} columns={getPlayerCols()} hideFooter density="compact" getRowId={r=>r.id} initialState={{ sorting: { sortModel: [{ field: 'ptsAvg', sort: 'desc' }] } }} sx={{ '& .adv-header': { bgcolor: '#fff3e0' } }} />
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