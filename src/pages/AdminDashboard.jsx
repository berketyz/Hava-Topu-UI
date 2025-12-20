import { useState } from 'react';
import { CircularProgress, Alert, Snackbar } from '@mui/material';
import { api } from '../api';
import '../styles/AdminDashboard.css';

export default function AdminDashboard() {
    const [loadingBlock, setLoadingBlock] = useState(null); // 'matchResults', 'standings', 'analyses', 'playerInfo'
    const [message, setMessage] = useState({ type: '', text: '', open: false });

    const runAction = async (blockId, actionFn, ...args) => {
        setLoadingBlock(blockId);
        try {
            const res = await actionFn(...args);
            const msgText = typeof res.data === 'string' ? res.data : 'İşlem Başarıyla Tamamlandı';
            setMessage({ type: 'success', text: msgText, open: true });
        } catch (err) {
            setMessage({ type: 'error', text: 'Hata oluştu: ' + err.message, open: true });
        } finally {
            setLoadingBlock(null);
        }
    };

    return (
        <div className="admin-dashboard">
            <div className="admin-dashboard-content">
                <div className="admin-grid">
                    {/* Top Left Block */}
                    <div 
                        className={`admin-grid-block ${loadingBlock === 'matchResults' ? 'loading' : ''}`}
                        onClick={() => !loadingBlock && runAction('matchResults', api.scrapeMonths, 2026, ["december"])}
                    >
                        <div className="admin-image-container">
                            <img src="/wallpapers/wp_1.jpg" alt="Görsel 1" className="admin-image" />
                        </div>
                        {loadingBlock === 'matchResults' && (
                            <div className="loading-overlay">
                                <CircularProgress size={60} sx={{ color: '#ffffff' }} />
                            </div>
                        )}
                        <button 
                            className="admin-action-button"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!loadingBlock) runAction('matchResults', api.scrapeMonths, 2026, ["december"]);
                            }}
                            disabled={!!loadingBlock}
                        >
                            MAÇ SONUÇLARINI ÇEK
                        </button>
                    </div>

                    {/* Top Right Block */}
                    <div 
                        className={`admin-grid-block ${loadingBlock === 'standings' ? 'loading' : ''}`}
                        onClick={() => !loadingBlock && runAction('standings', api.scrapeStandings, 2026)}
                    >
                        <div className="admin-image-container">
                            <img src="/wallpapers/wp_2.jpg" alt="Görsel 2" className="admin-image" />
                        </div>
                        {loadingBlock === 'standings' && (
                            <div className="loading-overlay">
                                <CircularProgress size={60} sx={{ color: '#ffffff' }} />
                            </div>
                        )}
                        <button 
                            className="admin-action-button"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!loadingBlock) runAction('standings', api.scrapeStandings, 2026);
                            }}
                            disabled={!!loadingBlock}
                        >
                            LİG SIRALAMASINI ÇEK
                        </button>
                    </div>

                    {/* Bottom Left Block */}
                    <div 
                        className={`admin-grid-block ${loadingBlock === 'analyses' ? 'loading' : ''}`}
                        onClick={() => !loadingBlock && runAction('analyses', api.calculateStats)}
                    >
                        <div className="admin-image-container">
                            <img src="/wallpapers/wp_3.jpg" alt="Görsel 3" className="admin-image" />
                        </div>
                        {loadingBlock === 'analyses' && (
                            <div className="loading-overlay">
                                <CircularProgress size={60} sx={{ color: '#ffffff' }} />
                            </div>
                        )}
                        <button 
                            className="admin-action-button"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!loadingBlock) runAction('analyses', api.calculateStats);
                            }}
                            disabled={!!loadingBlock}
                        >
                            ANALİZLERİ HESAPLA
                        </button>
                    </div>

                    {/* Bottom Right Block */}
                    <div 
                        className={`admin-grid-block ${loadingBlock === 'playerInfo' ? 'loading' : ''}`}
                        onClick={() => !loadingBlock && runAction('playerInfo', api.scrapeBios)}
                    >
                        <div className="admin-image-container">
                            <img src="/wallpapers/wp_4.jpg" alt="Görsel 4" className="admin-image" />
                        </div>
                        {loadingBlock === 'playerInfo' && (
                            <div className="loading-overlay">
                                <CircularProgress size={60} sx={{ color: '#ffffff' }} />
                            </div>
                        )}
                        <button 
                            className="admin-action-button"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!loadingBlock) runAction('playerInfo', api.scrapeBios);
                            }}
                            disabled={!!loadingBlock}
                        >
                            OYUNCU BİLGİLERİNİ ÇEK
                        </button>
                    </div>
                </div>
            </div>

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
        </div>
    );
}