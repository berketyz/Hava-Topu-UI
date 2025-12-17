import { useEffect, useState } from 'react';
import { Grid, Paper, Typography, Box, Card, CardActionArea } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Teams() {
    const [east, setEast] = useState([]);
    const [west, setWest] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        api.getStandings().then(res => {
            const data = res.data;
            // Alfabetik Sırala
            setEast(data.filter(t => t.conference === 'East').sort((a,b) => a.teamName.localeCompare(b.teamName)));
            setWest(data.filter(t => t.conference === 'West').sort((a,b) => a.teamName.localeCompare(b.teamName)));
        });
    }, []);

    const TeamCard = ({ team }) => (
        <Grid item xs={6} sm={4} md={3} sx={{ display: 'flex' }}> {/* display: flex ekledik ki grid hücresi dolsun */}
            <Card 
                elevation={3} 
                sx={{ 
                    borderRadius: 3, 
                    height: 180, 
                    width: '100%', // DÜZELTME: Genişliği fulledik
                    display: 'flex', // İçeriği esnetmek için
                    transition: '0.2s', 
                    '&:hover': { transform: 'scale(1.05)', boxShadow: 6 } 
                }}
            >
                <CardActionArea 
                    onClick={() => navigate(`/team/${team.teamCode}`)} 
                    sx={{ 
                        p: 2, 
                        display:'flex', 
                        flexDirection:'column', 
                        alignItems:'center', 
                        justifyContent: 'center',
                        height: '100%',
                        width: '100%'
                    }}
                >
                    <img 
                        src={`/logos/${team.teamCode}.png`} 
                        alt={team.teamCode} 
                        style={{ width: 60, height: 60, objectFit: 'contain', marginBottom: 15 }} 
                        onError={(e) => e.target.style.display='none'} 
                    />
                    <Typography 
                        variant="body1" 
                        align="center" 
                        fontWeight="bold" 
                        sx={{ 
                            fontSize: '0.9rem', 
                            lineHeight: 1.2,
                            width: '100%', // Metni de ortala ve yay
                            wordWrap: 'break-word'
                        }}
                    >
                        {team.teamName}
                    </Typography>
                </CardActionArea>
            </Card>
        </Grid>
    );

    return (
        <Box sx={{ p: 4 }}>
            <Typography variant="h4" align="center" gutterBottom sx={{ fontWeight: 'bold', mb: 4, color: '#1a237e' }}>
                NBA TAKIMLARI
            </Typography>
            
            <Grid container spacing={4}>
                {/* DOĞU */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={2} sx={{ p: 3, bgcolor: '#e3f2fd', borderRadius: 4, height: '100%' }}>
                        <Typography variant="h5" align="center" sx={{ color: '#1565c0', mb: 3, fontWeight: '900' }}>DOĞU KONFERANSI</Typography>
                        <Grid container spacing={2}>
                            {east.map(t => <TeamCard key={t.id} team={t} />)}
                        </Grid>
                    </Paper>
                </Grid>

                {/* BATI */}
                <Grid item xs={12} md={6}>
                    <Paper elevation={2} sx={{ p: 3, bgcolor: '#ffebee', borderRadius: 4, height: '100%' }}>
                        <Typography variant="h5" align="center" sx={{ color: '#c62828', mb: 3, fontWeight: '900' }}>BATI KONFERANSI</Typography>
                        <Grid container spacing={2}>
                            {west.map(t => <TeamCard key={t.id} team={t} />)}
                        </Grid>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
}