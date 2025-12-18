import { useState, useEffect } from 'react';
import { 
    AppBar, Toolbar, Typography, Button, Box, Dialog, DialogTitle, DialogContent, 
    TextField, Grid, FormControl, InputLabel, Select, MenuItem, List, ListItem, 
    ListItemText, ListItemAvatar, Avatar, Divider, IconButton, Stack 
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import SportsBasketballIcon from '@mui/icons-material/SportsBasketball';
import CloseIcon from '@mui/icons-material/Close';
import SettingsIcon from '@mui/icons-material/Settings';
import NoteIcon from '@mui/icons-material/Note';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const navigate = useNavigate();
    const { isAuthenticated, user, logout } = useAuth();
    const [openSearch, setOpenSearch] = useState(false);
    const [allPlayers, setAllPlayers] = useState([]);
    const [searchName, setSearchName] = useState('');
    const [searchTeam, setSearchTeam] = useState('');

    useEffect(() => {
        if (openSearch && allPlayers.length === 0) {
            api.getPlayerOverall().then(res => {
                const unique = [];
                const map = new Map();
                for (const item of res.data) {
                    if(!map.has(item.playerName)){
                        map.set(item.playerName, true);
                        unique.push(item);
                    }
                }
                setAllPlayers(unique.sort((a,b) => a.playerName.localeCompare(b.playerName)));
            });
        }
    }, [openSearch]);

    const filteredPlayers = allPlayers.filter(p => {
        const matchName = p.playerName.toLowerCase().includes(searchName.toLowerCase());
        const matchTeam = searchTeam ? p.teamCode === searchTeam : true;
        return matchName && matchTeam;
    });

    const handlePlayerClick = (name) => {
        setOpenSearch(false);
        navigate(`/player/${name}`);
    };

    return (
        <>
            <AppBar position="static" sx={{ bgcolor: '#1a237e' }}>
                <Toolbar>
                    <SportsBasketballIcon sx={{ mr: 2 }} />
                    <Typography variant="h5" component="div" sx={{ flexGrow: 1, fontWeight: '900', letterSpacing: 1 }}>
                        HAVA TOPU
                    </Typography>
                    
                    {/* MENÜ GRUPLAMASI */}
                    <Stack direction="row" spacing={1} alignItems="center">
                        
                        {/* 1. YÖNETİM (Ayrı Stil) */}
                        <Button 
                            color="inherit" 
                            component={Link} 
                            to="/" 
                            startIcon={<SettingsIcon sx={{ fontSize: 18 }} />}
                            sx={{ bgcolor: 'rgba(255,255,255,0.1)', mr: 1, px: 2 }}
                        >
                            VERİ YÖNETİMİ
                        </Button>

                        <Divider orientation="vertical" flexItem sx={{ bgcolor: 'rgba(255,255,255,0.3)', height: 25, alignSelf: 'center' }} />

                        {/* 2. ANA VERİLER */}
                        <Button color="inherit" component={Link} to="/results">SONUÇLAR</Button>
                        <Button color="inherit" component={Link} to="/teams">TAKIMLAR</Button>
                        <Button color="inherit" onClick={() => setOpenSearch(true)}>OYUNCULAR</Button>

                        <Divider orientation="vertical" flexItem sx={{ bgcolor: 'rgba(255,255,255,0.3)', height: 25, alignSelf: 'center' }} />

                        {/* 3. İSTATİSTİKLER */}
                        <Button color="inherit" component={Link} to="/stats-teams">TAKIM İSTATİSTİKLERİ</Button>
                        <Button color="inherit" component={Link} to="/stats-players">OYUNCU İSTATİSTİKLERİ</Button>
                        <Button color="inherit" component={Link} to="/standings" sx={{ fontWeight: 'bold', color: '#ffecb3' }}>LİG SIRALAMASI</Button>

                        <Divider orientation="vertical" flexItem sx={{ bgcolor: 'rgba(255,255,255,0.3)', height: 25, alignSelf: 'center' }} />

                        {/* 4. KULLANICI */}
                        {isAuthenticated ? (
                            <>
                                <Button 
                                    color="inherit" 
                                    component={Link} 
                                    to="/notes"
                                    startIcon={<NoteIcon />}
                                >
                                    NOTLAR
                                </Button>
                                <Button 
                                    color="inherit" 
                                    onClick={logout}
                                    startIcon={<LogoutIcon />}
                                >
                                    {user?.username}
                                </Button>
                            </>
                        ) : (
                            <Button 
                                color="inherit" 
                                component={Link} 
                                to="/login"
                                startIcon={<LoginIcon />}
                            >
                                GİRİŞ YAP
                            </Button>
                        )}
                    </Stack>
                </Toolbar>
            </AppBar>

            {/* ARAMA MODALI (Değişmedi) */}
            <Dialog open={openSearch} onClose={() => setOpenSearch(false)} fullWidth maxWidth="sm">
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    OYUNCU ARAMA
                    <IconButton onClick={() => setOpenSearch(false)}><CloseIcon /></IconButton>
                </DialogTitle>
                <DialogContent dividers>
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                        <Grid item xs={12} sm={8}>
                            <TextField 
                                fullWidth label="Oyuncu İsmi" variant="outlined" 
                                value={searchName} onChange={(e) => setSearchName(e.target.value)}
                                autoFocus
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <FormControl fullWidth>
                                <InputLabel>Takım</InputLabel>
                                <Select value={searchTeam} label="Takım" onChange={(e) => setSearchTeam(e.target.value)}>
                                    <MenuItem value=""><em>Tümü</em></MenuItem>
                                    <MenuItem value="BOS">Boston</MenuItem>
                                    <MenuItem value="LAL">Lakers</MenuItem>
                                    <MenuItem value="GSW">Warriors</MenuItem>
                                    <MenuItem value="MIA">Miami</MenuItem>
                                    <MenuItem value="PHI">Philadelphia</MenuItem>
                                    <MenuItem value="MIL">Milwaukee</MenuItem>
                                    <MenuItem value="DEN">Denver</MenuItem>
                                    <MenuItem value="PHX">Phoenix</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                    <List sx={{ maxHeight: 400, overflow: 'auto', bgcolor: '#f9f9f9', borderRadius: 2 }}>
                        {filteredPlayers.slice(0, 50).map((p, index) => (
                            <div key={index}>
                                <ListItem button onClick={() => handlePlayerClick(p.playerName)}>
                                    <ListItemAvatar><Avatar sx={{ bgcolor: '#1a237e' }}>{p.playerName.charAt(0)}</Avatar></ListItemAvatar>
                                    <ListItemText primary={<Typography fontWeight="bold">{p.playerName}</Typography>} secondary={`Takım: ${p.teamCode} | Maç: ${p.gamesPlayed} | Ort: ${p.ptsAvg}`} />
                                    <img src={`/logos/${p.teamCode}.png`} alt="" style={{ height: 30 }} onError={(e)=>e.target.style.display='none'} />
                                </ListItem>
                                <Divider variant="inset" component="li" />
                            </div>
                        ))}
                    </List>
                </DialogContent>
            </Dialog>
        </>
    );
}