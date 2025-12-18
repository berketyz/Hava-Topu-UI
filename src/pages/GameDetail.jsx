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

    const playerCols = [
        { field: 'playerName', headerName: 'Player', width: 160, renderCell: renderPlayerLink }, // EKLENDİ
        { field: 'mp', headerName: 'MIN', width: 60 },
        { field: 'pts', headerName: 'PTS', width: 60, type: 'number', headerClassName: 'highlight-header' },
        { field: 'trb', headerName: 'REB', width: 60, type: 'number' },
        { field: 'ast', headerName: 'AST', width: 60, type: 'number' },
        { field: 'stl', headerName: 'STL', width: 60, type: 'number' },
        { field: 'blk', headerName: 'BLK', width: 60, type: 'number' },
        { field: 'fgm', headerName: 'FGM', width: 60, type: 'number' },
        { field: 'fga', headerName: 'FGA', width: 60, type: 'number' },
        { field: 'fg3m', headerName: '3PM', width: 60, type: 'number' },
        { field: 'fg3a', headerName: '3PA', width: 60, type: 'number' },
        { field: 'ftm', headerName: 'FTM', width: 60, type: 'number' },
        { field: 'fta', headerName: 'FTA', width: 60, type: 'number' },
        { field: 'tov', headerName: 'TOV', width: 60, type: 'number' },
        { field: 'pf', headerName: 'PF', width: 50, type: 'number' },
        { field: 'plusMinus', headerName: '+/-', width: 60, type: 'number' },
        { field: 'tsPct', headerName: 'TS%', width: 70, type: 'number', valueFormatter: pctFormatter },
        { field: 'efgPct', headerName: 'eFG%', width: 70, type: 'number', valueFormatter: pctFormatter },
        { field: 'usgPct', headerName: 'USG%', width: 70, type: 'number' },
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
                        <Chip label="FINAL" color={game.overtimeCount > 0 ? "error" : "success"} size="small" sx={{ fontWeight: 'bold' }} />
                        <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1 }}>{new Date(game.gameDate).toLocaleDateString()}</Typography>
                    </Grid>
                    <Grid item xs={4} sx={{ textAlign: 'center', cursor:'pointer' }} onClick={()=>navigate(`/team/${game.awayTeamCode}`)}>
                        <img src={`/logos/${game.awayTeamCode}.png`} alt="" style={{ height: 80, objectFit:'contain' }} onError={(e) => e.target.style.display='none'} />
                        <Typography variant="h3" fontWeight="900" sx={{ mt: 1 }}>{game.awayTeamCode}</Typography>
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
                        rows={tab === 0 ? homePlayers : awayPlayers} 
                        columns={playerCols} 
                        hideFooter density="compact" disableRowSelectionOnClick
                        getRowId={(row) => row.id || Math.random()}
                        sx={{ border: 'none', '& .MuiDataGrid-columnHeaders': { backgroundColor: '#f0f0f0', fontWeight: 'bold' }, '& .highlight-header': { backgroundColor: '#e3f2fd' } }}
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