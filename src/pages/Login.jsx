import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
    Container, Paper, TextField, Button, Typography, Box, Alert, 
    Tabs, Tab, CircularProgress 
} from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const navigate = useNavigate();
    const { login, register } = useAuth();
    const [tab, setTab] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    // Login form
    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    
    // Register form
    const [regUsername, setRegUsername] = useState('');
    const [regPassword, setRegPassword] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        const result = await login(loginUsername, loginPassword);
        setLoading(false);
        
        if (result.success) {
            navigate('/');
        } else {
            setError(result.message);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        const result = await register(regUsername, regPassword);
        setLoading(false);
        
        if (result.success) {
            navigate('/');
        } else {
            setError(result.message);
        }
    };

    return (
        <Container maxWidth="sm" sx={{ mt: 8 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                <Typography variant="h4" gutterBottom align="center" sx={{ fontWeight: 'bold', color: '#1a237e', mb: 3 }}>
                    HAVA TOPU
                </Typography>

                <Tabs value={tab} onChange={(e, newValue) => { setTab(newValue); setError(''); }} centered>
                    <Tab label="Giriş Yap" />
                    <Tab label="Kayıt Ol" />
                </Tabs>

                {error && (
                    <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>
                )}

                {tab === 0 ? (
                    <Box component="form" onSubmit={handleLogin} sx={{ mt: 3 }}>
                        <TextField
                            fullWidth
                            label="Kullanıcı Adı"
                            variant="outlined"
                            value={loginUsername}
                            onChange={(e) => setLoginUsername(e.target.value)}
                            required
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth
                            label="Şifre"
                            type="password"
                            variant="outlined"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            required
                            sx={{ mb: 2 }}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            size="large"
                            disabled={loading}
                            sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#283593' }, mb: 2 }}
                        >
                            {loading ? <CircularProgress size={24} /> : 'Giriş Yap'}
                        </Button>
                    </Box>
                ) : (
                    <Box component="form" onSubmit={handleRegister} sx={{ mt: 3 }}>
                        <TextField
                            fullWidth
                            label="Kullanıcı Adı"
                            variant="outlined"
                            value={regUsername}
                            onChange={(e) => setRegUsername(e.target.value)}
                            required
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth
                            label="Şifre"
                            type="password"
                            variant="outlined"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            required
                            sx={{ mb: 2 }}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            size="large"
                            disabled={loading}
                            sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#283593' }, mb: 2 }}
                        >
                            {loading ? <CircularProgress size={24} /> : 'Kayıt Ol'}
                        </Button>
                    </Box>
                )}

                <Box sx={{ textAlign: 'center', mt: 2 }}>
                    <Link to="/" style={{ color: '#1a237e', textDecoration: 'none' }}>
                        Ana Sayfaya Dön
                    </Link>
                </Box>
            </Paper>
        </Container>
    );
}

