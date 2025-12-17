import { useEffect, useState } from 'react';
import { Container, Paper, Typography, Box, Grid, Button, Chip, Divider, CircularProgress } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

export default function Results() {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        api.getGames().then(res => setGames(res.data)).catch(err => console.error(err)).finally(() => setLoading(false));
    }, []);

    const groupedGames = games.reduce((groups, game) => {
        const date = new Date(game.gameDate).toLocaleDateString('tr-TR', { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
        });
        if (!groups[date]) groups[date] = [];
        groups[date].push(game);
        return groups;
    }, {});

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;

    // --- YÖNLENDİRME FONKSİYONU ---
    const goToTeam = (e, code) => {
        e.stopPropagation(); // Kartın tıklanmasını engelle
        navigate(`/team/${code}`);
    };

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: '#1a237e', mb: 3 }}>
                Maç Sonuçları
            </Typography>

            {Object.keys(groupedGames).map((date) => (
                <Box key={date} sx={{ mb: 5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Chip label={date} color="primary" variant="outlined" sx={{ fontWeight: 'bold', fontSize: '1rem', px: 2, bgcolor:'white' }} />
                        <Divider sx={{ flexGrow: 1, ml: 2 }} />
                    </Box>

                    <Grid container spacing={2}>
                        {groupedGames[date].map((game) => (
                            <Grid item xs={12} key={game.id}>
                                <Paper 
                                    elevation={3} 
                                    sx={{ 
                                        p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        transition: '0.2s', cursor: 'pointer', borderRadius: 3,
                                        '&:hover': { transform: 'scale(1.01)', boxShadow: 6 }
                                    }}
                                    onClick={() => navigate(`/game/${game.id}`)}
                                >
                                    {/* SOL TAKIM - Tıklanabilir */}
                                    <Box 
                                        onClick={(e) => goToTeam(e, game.homeTeamCode)}
                                        sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, justifyContent: 'flex-end', cursor: 'pointer', '&:hover': { opacity: 0.7 } }}
                                    >
                                        <Typography variant="h6" fontWeight="bold" sx={{ display: { xs: 'none', sm: 'block' } }}>{game.homeTeamCode}</Typography>
                                        <img src={`/logos/${game.homeTeamCode}.png`} alt="" style={{ width: 45, height: 45, objectFit:'contain' }} onError={(e) => e.target.style.display='none'} />
                                    </Box>

                                    {/* SKOR */}
                                    <Box sx={{ textAlign: 'center', minWidth: 140, px: 2 }}>
                                        <Typography variant="h4" fontWeight="900" color="#1a237e" sx={{ lineHeight: 1 }}>{game.homeScore} - {game.awayScore}</Typography>
                                        {game.overtimeCount > 0 && <Typography variant="caption" color="error" fontWeight="bold">UZATMA ({game.overtimeCount})</Typography>}
                                    </Box>

                                    {/* SAĞ TAKIM - Tıklanabilir */}
                                    <Box 
                                        onClick={(e) => goToTeam(e, game.awayTeamCode)}
                                        sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, justifyContent: 'flex-start', cursor: 'pointer', '&:hover': { opacity: 0.7 } }}
                                    >
                                        <img src={`/logos/${game.awayTeamCode}.png`} alt="" style={{ width: 45, height: 45, objectFit:'contain' }} onError={(e) => e.target.style.display='none'} />
                                        <Typography variant="h6" fontWeight="bold" sx={{ display: { xs: 'none', sm: 'block' } }}>{game.awayTeamCode}</Typography>
                                    </Box>

                                    <Box sx={{ ml: 2, color: 'text.secondary' }}><ArrowForwardIcon /></Box>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            ))}
        </Container>
    );
}