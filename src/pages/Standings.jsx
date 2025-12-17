import { useEffect, useState } from 'react';
import { Grid, Paper, Typography, Box } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { api } from '../api';
import { useNavigate } from 'react-router-dom'; // EKLENDİ

export default function Standings() {
    const [east, setEast] = useState([]);
    const [west, setWest] = useState([]);
    const navigate = useNavigate(); // EKLENDİ

    useEffect(() => {
        api.getStandings().then(res => {
            const data = res.data;
            const sortAndRank = (list) => {
                return list
                    .sort((a, b) => a.rank - b.rank)
                    .map((item, index) => ({ ...item, rank: index + 1 }));
            };
            setEast(sortAndRank(data.filter(t => t.conference === 'East')));
            setWest(sortAndRank(data.filter(t => t.conference === 'West')));
        });
    }, []);

    // --- GÜNCELLENDİ: TIKLANABİLİR TAKIM ALANI ---
    const renderTeamWithLogo = (params) => {
        const code = params.row.teamCode; 
        
        return (
            <Box 
                onClick={() => navigate(`/team/${code}`)} // YÖNLENDİRME
                sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 1, 
                    cursor: 'pointer', // EL İŞARETİ
                    '&:hover': { textDecoration: 'underline', color: 'primary.main' } // HOVER EFEKTİ
                }}
            >
                {code && (
                    <img 
                        src={`/logos/${code}.png`} 
                        alt={code} 
                        style={{ width: 28, height: 28, objectFit: 'contain' }}
                        onError={(e) => { e.target.style.display = 'none'; }}
                    />
                )}
                <span style={{ fontWeight: 'bold' }}>{params.value}</span>
            </Box>
        );
    };

    const cols = [
        { field: 'rank', headerName: '#', width: 50, align: 'center', headerAlign: 'center' },
        { field: 'teamName', headerName: 'Takım', width: 200, renderCell: renderTeamWithLogo },
        { field: 'wins', headerName: 'G', width: 60 },
        { field: 'losses', headerName: 'M', width: 60 },
        { field: 'winPct', headerName: 'G%', width: 70 },
        { field: 'gamesBehind', headerName: 'Fark', width: 60 },
        { field: 'streak', headerName: 'Seri', width: 80 },
    ];

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" align="center" gutterBottom sx={{ fontWeight: 'bold' }}>GÜNCEL PUAN DURUMU</Typography>
            <Grid container spacing={4} justifyContent="center">
                <Grid item xs={12} md={5}>
                    <Paper elevation={3} sx={{ p: 1, bgcolor: '#e3f2fd' }}>
                        <Typography variant="h6" align="center" sx={{ color: '#1565c0', mb: 1, fontWeight: 'bold' }}>DOĞU KONFERANSI</Typography>
                        <Box sx={{ height: 650, width: '100%', bgcolor: 'white' }}>
                            <DataGrid rows={east} columns={cols} hideFooter density="compact" disableRowSelectionOnClick />
                        </Box>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={5}>
                    <Paper elevation={3} sx={{ p: 1, bgcolor: '#ffebee' }}>
                        <Typography variant="h6" align="center" sx={{ color: '#c62828', mb: 1, fontWeight: 'bold' }}>BATI KONFERANSI</Typography>
                        <Box sx={{ height: 650, width: '100%', bgcolor: 'white' }}>
                            <DataGrid rows={west} columns={cols} hideFooter density="compact" disableRowSelectionOnClick />
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
}