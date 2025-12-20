import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Paper, Typography, Box, Grid, CircularProgress, Button, Tabs, Tab, Chip, Stack, Divider } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { api } from '../api';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import NotesSection from '../components/NotesSection';

export default function GameDetail() {
    const { gameId } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState(0); 

    useEffect(() => {
        if (!gameId) return;
        api.getGameDetails(gameId)
            .then(res => setData(res.data))
            .catch(err => console.error("API Hatası:", err))
            .finally(() => setLoading(false));
    }, [gameId]);

    const calcPct = (made, att) => {
        const m = parseFloat(made) || 0;
        const a = parseFloat(att) || 0;
        if (a === 0) return '0.0%';
        return ((m / a) * 100).toFixed(1) + '%';
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
    if (!data) return <Typography align="center" mt={10} color="error">Veri alınamadı.</Typography>;

    const game = data.game || data.Game;
    const players = data.players || data.Players || [];

    if (!game) return <Typography align="center" mt={10}>Maç verisi bozuk.</Typography>;

    const homePlayers = players.filter(p => p.teamCode === game.homeTeamCode);
    const awayPlayers = players.filter(p => p.teamCode === game.awayTeamCode);

    const getColor = (val1, val2, invert = false) => {
        const v1 = parseFloat(val1) || 0;
        const v2 = parseFloat(val2) || 0;
        if (invert) return v1 < v2 ? 'success.main' : v1 > v2 ? 'text.secondary' : 'text.primary';
        return v1 > v2 ? 'success.main' : v1 < v2 ? 'text.secondary' : 'text.primary';
    };

    const StatBox = ({ label, homeVal, awayVal, subLabelHome, subLabelAway, invert = false }) => (
        <Paper elevation={0} sx={{ p: 1.5, minWidth: 110, textAlign: 'center', bgcolor: '#f5f5f5', borderRadius: 2, border: '1px solid #e0e0e0', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#757575', mb: 0.5, fontSize: '0.7rem' }}>{label}</Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 0.5 }}>
                <Box>
                    <Typography variant="body1" fontWeight="900" color={getColor(homeVal, awayVal, invert)}>{homeVal}</Typography>
                    {subLabelHome && <Typography variant="caption" display="block" color="text.secondary" sx={{fontSize:'0.65rem'}}>{subLabelHome}</Typography>}
                </Box>
                <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
                <Box>
                    <Typography variant="body1" fontWeight="900" color={getColor(awayVal, homeVal, invert)}>{awayVal}</Typography>
                    {subLabelAway && <Typography variant="caption" display="block" color="text.secondary" sx={{fontSize:'0.65rem'}}>{subLabelAway}</Typography>}
                </Box>
            </Box>
        </Paper>
    );

    const pctFormatter = (params) => params.value ? `${params.value}%` : '-';
    
    // --- OYUNCU İSMİNE TIKLAMA ÖZELLİĞİ ---
    const renderPlayerLink = (params) => (
        <Box 
            onClick={(e) => { e.stopPropagation(); navigate(`/player/${params.value}`); }}
            sx={{ cursor: 'pointer', fontWeight: 'bold', width:'100%', height:'100%', display:'flex', alignItems:'center', '&:hover': { color: 'primary.main', textDecoration: 'underline' } }}
        >
            {params.value}
        </Box>
    );

    // --- STARTER/BENCH RENDERER ---
    const renderStarter = (params) => (
        <Chip 
            label={params.value ? 'ST' : 'BN'} 
            size="small" 
            color={params.value ? 'primary' : 'default'}
            sx={{ fontWeight: 'bold', minWidth: 45 }}
        />
    );

    // Sort players: starters first, then by points
    const sortPlayers = (players) => {
        return [...players].sort((a, b) => {
            if (a.isStarter !== b.isStarter) {
                return a.isStarter ? -1 : 1; // Starters first
            }
            return (b.pts || 0) - (a.pts || 0); // Then by points
        });
    };

    const sortedHomePlayers = sortPlayers(homePlayers);
    const sortedAwayPlayers = sortPlayers(awayPlayers);

    const playerCols = [
        { field: 'isStarter', headerName: 'Role', width: 70, renderCell: renderStarter, sortable: false },
        { field: 'playerName', headerName: 'Player', width: 170, renderCell: renderPlayerLink },
        { field: 'mp', headerName: 'MIN', width: 65 },
        { field: 'pts', headerName: 'PTS', width: 65, type: 'number', headerClassName: 'highlight-header' },
        { field: 'trb', headerName: 'REB', width: 65, type: 'number' },
        { field: 'ast', headerName: 'AST', width: 65, type: 'number' },
        { field: 'stl', headerName: 'STL', width: 65, type: 'number' },
        { field: 'blk', headerName: 'BLK', width: 65, type: 'number' },
        { field: 'fgm', headerName: 'FGM', width: 65, type: 'number' },
        { field: 'fga', headerName: 'FGA', width: 65, type: 'number' },
        { field: 'fg3m', headerName: '3PM', width: 65, type: 'number' },
        { field: 'fg3a', headerName: '3PA', width: 65, type: 'number' },
        { field: 'ftm', headerName: 'FTM', width: 65, type: 'number' },
        { field: 'fta', headerName: 'FTA', width: 65, type: 'number' },
        { field: 'orb', headerName: 'ORB', width: 65, type: 'number' },
        { field: 'drb', headerName: 'DRB', width: 65, type: 'number' },
        { field: 'tov', headerName: 'TOV', width: 65, type: 'number' },
        { field: 'pf', headerName: 'PF', width: 60, type: 'number' },
        { field: 'plusMinus', headerName: '+/-', width: 65, type: 'number' },
        { field: 'tsPct', headerName: 'TS%', width: 75, type: 'number', valueFormatter: pctFormatter, headerClassName: 'adv-header' },
        { field: 'efgPct', headerName: 'eFG%', width: 75, type: 'number', valueFormatter: pctFormatter, headerClassName: 'adv-header' },
        { field: 'usgPct', headerName: 'USG%', width: 75, type: 'number', headerClassName: 'adv-header' },
        { field: 'oRtg', headerName: 'ORtg', width: 75, type: 'number', headerClassName: 'adv-header' },
        { field: 'dRtg', headerName: 'DRtg', width: 75, type: 'number', headerClassName: 'adv-header' },
        { field: 'bpm', headerName: 'BPM', width: 75, type: 'number', headerClassName: 'adv-header' },
    ];

    return (
        <Container maxWidth="xl" sx={{ mt: 4, mb: 8 }}>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/results')} sx={{ mb: 2 }}>Geri Dön</Button>

            <Paper elevation={4} sx={{ p: 3, mb: 3, borderRadius: 4, background: 'linear-gradient(135deg, #fff 0%, #f4f6f8 100%)' }}>
                <Grid container alignItems="center" justifyContent="center">
                    <Grid item xs={4} sx={{ textAlign: 'center', cursor:'pointer' }} onClick={()=>navigate(`/team/${game.homeTeamCode}`)}>
                        <img src={`/logos/${game.homeTeamCode}.png`} alt="" style={{ height: 80, objectFit:'contain' }} onError={(e) => e.target.style.display='none'} />
                        <Typography variant="h3" fontWeight="900" sx={{ mt: 1 }}>{game.homeTeamCode}</Typography>
                    </Grid>
                    <Grid item xs={4} sx={{ textAlign: 'center' }}>
                        <Typography variant="h2" fontWeight="900" color="#1a237e">{game.homeScore} - {game.awayScore}</Typography>
                        <Chip label={game.overtimeCount > 0 ? `FINAL (${game.overtimeCount}OT)` : "FINAL"} color={game.overtimeCount > 0 ? "error" : "success"} size="small" sx={{ fontWeight: 'bold', mb: 1 }} />
                        <Typography variant="subtitle2" color="text.secondary">{new Date(game.gameDate).toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</Typography>
                        {game.attendance > 0 && <Typography variant="caption" color="text.secondary">Seyirci: {game.attendance.toLocaleString()}</Typography>}
                        {game.duration && <Typography variant="caption" color="text.secondary" display="block">Süre: {game.duration}</Typography>}
                    </Grid>
                    <Grid item xs={4} sx={{ textAlign: 'center', cursor:'pointer' }} onClick={()=>navigate(`/team/${game.awayTeamCode}`)}>
                        <img src={`/logos/${game.awayTeamCode}.png`} alt="" style={{ height: 80, objectFit:'contain' }} onError={(e) => e.target.style.display='none'} />
                        <Typography variant="h3" fontWeight="900" sx={{ mt: 1 }}>{game.awayTeamCode}</Typography>
                    </Grid>
                </Grid>

                {/* Quarter Scores Table */}
                <Grid container spacing={2} sx={{ mt: 2 }} justifyContent="center">
                    <Grid item xs={12} md={5}>
                        <Paper elevation={0} sx={{ p: 2, bgcolor: '#fff', borderRadius: 2, border: '1px solid #e0e0e0' }}>
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1.5, textAlign: 'center' }}>Scoring</Typography>
                            <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr>
                                        <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>Team</th>
                                        <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>1</th>
                                        <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>2</th>
                                        <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>3</th>
                                        <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>4</th>
                                        {game.overtimeCount > 0 && <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold', color: 'warning.main' }}>OT</th>}
                                        <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>T</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td style={{ padding: '8px', fontWeight: 'bold' }}>{game.homeTeamCode}</td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.homeQ1}</td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.homeQ2}</td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.homeQ3}</td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.homeQ4}</td>
                                        {game.overtimeCount > 0 && <td style={{ padding: '8px', textAlign: 'center', color: 'warning.main' }}>{game.homeOT}</td>}
                                        <td style={{ padding: '8px', textAlign: 'center', fontWeight: 'bold' }}>{game.homeScore}</td>
                                    </tr>
                                    <tr>
                                        <td style={{ padding: '8px', fontWeight: 'bold' }}>{game.awayTeamCode}</td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.awayQ1}</td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.awayQ2}</td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.awayQ3}</td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.awayQ4}</td>
                                        {game.overtimeCount > 0 && <td style={{ padding: '8px', textAlign: 'center', color: 'warning.main' }}>{game.awayOT}</td>}
                                        <td style={{ padding: '8px', textAlign: 'center', fontWeight: 'bold' }}>{game.awayScore}</td>
                                    </tr>
                                </tbody>
                            </Box>
                        </Paper>
                    </Grid>
                    <Grid item xs={12} md={5}>
                        <Paper elevation={0} sx={{ p: 2, bgcolor: '#fff', borderRadius: 2, border: '1px solid #e0e0e0' }}>
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1.5, textAlign: 'center' }}>Four Factors</Typography>
                            <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr>
                                        <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>Team</th>
                                        <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>Pace</th>
                                        <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>eFG%</th>
                                        <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>TOV%</th>
                                        <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>ORB%</th>
                                        <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>FT/FGA</th>
                                        <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #ddd', fontWeight: 'bold' }}>ORtg</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td style={{ padding: '8px', fontWeight: 'bold' }}>{game.homeTeamCode}</td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.homePace?.toFixed(1) || '-'}</td>
                                        <td style={{ padding: '8px', textAlign: 'center', color: game.homeEfG >= game.awayEfG ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                                            {game.homeEfG?.toFixed(3) || '-'}
                                        </td>
                                        <td style={{ padding: '8px', textAlign: 'center', color: game.homeTovPct <= game.awayTovPct ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                                            {game.homeTovPct > 100 ? (game.homeTovPct / 100).toFixed(1) : game.homeTovPct.toFixed(1)}%
                                        </td>
                                        <td style={{ padding: '8px', textAlign: 'center', color: game.homeOrbPct >= game.awayOrbPct ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                                            {game.homeOrbPct > 100 ? (game.homeOrbPct / 100).toFixed(1) : game.homeOrbPct.toFixed(1)}%
                                        </td>
                                        <td style={{ padding: '8px', textAlign: 'center', color: game.homeFtRate >= game.awayFtRate ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                                            {game.homeFtRate?.toFixed(3) || '-'}
                                        </td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.homeOffRtg?.toFixed(1) || '-'}</td>
                                    </tr>
                                    <tr>
                                        <td style={{ padding: '8px', fontWeight: 'bold' }}>{game.awayTeamCode}</td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.awayPace?.toFixed(1) || '-'}</td>
                                        <td style={{ padding: '8px', textAlign: 'center', color: game.awayEfG >= game.homeEfG ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                                            {game.awayEfG?.toFixed(3) || '-'}
                                        </td>
                                        <td style={{ padding: '8px', textAlign: 'center', color: game.awayTovPct <= game.homeTovPct ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                                            {game.awayTovPct > 100 ? (game.awayTovPct / 100).toFixed(1) : game.awayTovPct.toFixed(1)}%
                                        </td>
                                        <td style={{ padding: '8px', textAlign: 'center', color: game.awayOrbPct >= game.homeOrbPct ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                                            {game.awayOrbPct > 100 ? (game.awayOrbPct / 100).toFixed(1) : game.awayOrbPct.toFixed(1)}%
                                        </td>
                                        <td style={{ padding: '8px', textAlign: 'center', color: game.awayFtRate >= game.homeFtRate ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                                            {game.awayFtRate?.toFixed(3) || '-'}
                                        </td>
                                        <td style={{ padding: '8px', textAlign: 'center' }}>{game.awayOffRtg?.toFixed(1) || '-'}</td>
                                    </tr>
                                </tbody>
                            </Box>
                        </Paper>
                    </Grid>
                </Grid>
            </Paper>

            <Box sx={{ mb: 3, overflowX: 'auto', pb: 2 }}>
                <Stack direction="row" spacing={2} justifyContent={{ xs: 'flex-start', md: 'center' }} sx={{ minWidth: 'max-content' }}>
                    <StatBox label="FG" homeVal={calcPct(game.homeFgm, game.homeFga)} awayVal={calcPct(game.awayFgm, game.awayFga)} subLabelHome={`${game.homeFgm}/${game.homeFga}`} subLabelAway={`${game.awayFgm}/${game.awayFga}`} />
                    <StatBox label="3PT" homeVal={calcPct(game.homeFg3m, game.homeFg3a)} awayVal={calcPct(game.awayFg3m, game.awayFg3a)} subLabelHome={`${game.homeFg3m}/${game.homeFg3a}`} subLabelAway={`${game.awayFg3m}/${game.awayFg3a}`} />
                    <StatBox label="FT" homeVal={calcPct(game.homeFtm, game.homeFta)} awayVal={calcPct(game.awayFtm, game.awayFta)} subLabelHome={`${game.homeFtm}/${game.homeFta}`} subLabelAway={`${game.awayFtm}/${game.awayFta}`} />
                    <Divider orientation="vertical" flexItem />
                    <StatBox label="REB" homeVal={game.homeReb} awayVal={game.awayReb} />
                    <StatBox label="AST" homeVal={game.homeAst} awayVal={game.awayAst} />
                    <StatBox label="STL" homeVal={game.homeStl} awayVal={game.awayStl} />
                    <StatBox label="BLK" homeVal={game.homeBlk} awayVal={game.awayBlk} />
                    <Divider orientation="vertical" flexItem />
                    <StatBox label="TOV" homeVal={game.homeTov} awayVal={game.awayTov} invert={true} />
                    <StatBox label="PF" homeVal={game.homePf} awayVal={game.awayPf} invert={true} />
                </Stack>
            </Box>

            <Paper elevation={3} sx={{ borderRadius: 3, overflow: 'hidden' }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#fafafa' }}>
                    <Tabs value={tab} onChange={(e, v) => setTab(v)} centered variant="fullWidth" indicatorColor="primary">
                        <Tab label={`${game.homeTeamCode}`} sx={{ fontWeight: 'bold', fontSize: '1.1rem' }} />
                        <Tab label={`${game.awayTeamCode}`} sx={{ fontWeight: 'bold', fontSize: '1.1rem' }} />
                    </Tabs>
                </Box>
                <Box sx={{ height: 600, width: '100%' }}>
                    <DataGrid 
                        rows={tab === 0 ? sortedHomePlayers : sortedAwayPlayers} 
                        columns={playerCols} 
                        hideFooter density="compact" disableRowSelectionOnClick
                        getRowId={(row) => row.id || Math.random()}
                        sx={{ border: 'none', '& .MuiDataGrid-columnHeaders': { backgroundColor: '#f0f0f0', fontWeight: 'bold' }, '& .highlight-header': { backgroundColor: '#e3f2fd' }, '& .adv-header': { backgroundColor: '#fff3e0' } }}
                    />
                </Box>
            </Paper>

            <NotesSection 
                noteType="Game" 
                referenceId={gameId} 
                referenceName={`${game.homeTeamCode} vs ${game.awayTeamCode} - ${new Date(game.gameDate).toLocaleDateString()}`} 
            />
        </Container>
    );
}