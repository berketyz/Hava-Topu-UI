import { useState } from 'react';
import { Button, Container, Grid, Paper, Typography, CircularProgress, Alert, Snackbar, Box } from '@mui/material';
import { api } from '../api';

export default function AdminDashboard() {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '', open: false });

    const runAction = async (actionFn, ...args) => {
        setLoading(true);
        try {
            const res = await actionFn(...args);
            const msgText = typeof res.data === 'string' ? res.data : 'İşlem Başarıyla Tamamlandı';
            setMessage({ type: 'success', text: msgText, open: true });
        } catch (err) {
            setMessage({ type: 'error', text: 'Hata oluştu: ' + err.message, open: true });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                <Typography variant="h4" gutterBottom align="center" sx={{fontWeight:'bold', color:'#333'}}>
                    Veri Yönetim Paneli
                </Typography>
                <Typography variant="body1" gutterBottom align="center" sx={{mb: 4, color:'#666'}}>
                    Veritabanını güncellemek için aşağıdaki işlemleri sırasıyla yapabilirsiniz.
                </Typography>

                <Grid container spacing={3}>
                    <Grid item xs={12} sm={6}>
                        <Button 
                            fullWidth variant="contained" color="primary" size="large"
                            onClick={() => runAction(api.scrapeMonths, 2026, ["december"])}
                            disabled={loading}>
                            1. Maçları Çek (Güncel)
                        </Button>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <Button 
                            fullWidth variant="contained" color="secondary" size="large"
                            onClick={() => runAction(api.calculateStats)}
                            disabled={loading}>
                            2. Analizleri Hesapla
                        </Button>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <Button 
                            fullWidth variant="outlined" color="success"
                            onClick={() => runAction(api.scrapeBios)}
                            disabled={loading}>
                            3. Oyuncu Profillerini Güncelle
                        </Button>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <Button 
                            fullWidth variant="outlined" color="warning"
                            onClick={() => runAction(api.scrapeStandings, 2026)}
                            disabled={loading}>
                            4. Lig Sıralamasını Güncelle
                        </Button>
                    </Grid>
                </Grid>
                
                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                        <CircularProgress />
                    </Box>
                )}
            </Paper>

            <Snackbar 
                open={message.open} 
                autoHideDuration={6000} 
                onClose={() => setMessage({...message, open:false})}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={message.type || 'info'} sx={{ width: '100%' }}>
                    {message.text}
                </Alert>
            </Snackbar>
        </Container>
    );
}