import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container, Paper, Typography, Box, TextField, Button,
    Dialog, DialogTitle, DialogContent, DialogActions,
    Alert, CircularProgress, Select, MenuItem, FormControl, InputLabel,
    Autocomplete, List, ListItem, ListItemText, ListItemButton
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import DraggableStickyNote from '../components/DraggableStickyNote';

export default function Notes() {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [noteContent, setNoteContent] = useState('');
    const [noteType, setNoteType] = useState('Team');
    const [referenceId, setReferenceId] = useState('');
    const [referenceName, setReferenceName] = useState('');
    const [error, setError] = useState('');
    const [savingPosition, setSavingPosition] = useState(new Set());
    
    // Options for selection
    const [teams, setTeams] = useState([]);
    const [games, setGames] = useState([]);
    const [players, setPlayers] = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        loadNotes();
    }, [isAuthenticated, navigate]);

    const loadNotes = async () => {
        try {
            setLoading(true);
            const response = await api.getAllNotes();
            setNotes(response.data);
        } catch (error) {
            setError('Notlar yüklenirken hata oluştu');
        } finally {
            setLoading(false);
        }
    };

    const loadOptions = async (type) => {
        try {
            setLoadingOptions(true);
            if (type === 'Team') {
                const response = await api.getStandings();
                const uniqueTeams = [];
                const seen = new Set();
                response.data.forEach(team => {
                    if (!seen.has(team.teamCode)) {
                        seen.add(team.teamCode);
                        uniqueTeams.push({
                            id: team.teamCode,
                            name: team.teamName || team.teamCode,
                            code: team.teamCode
                        });
                    }
                });
                setTeams(uniqueTeams.sort((a, b) => a.name.localeCompare(b.name)));
            } else if (type === 'Game') {
                const response = await api.getGames();
                const gameList = response.data.slice(0, 100).map(game => ({
                    id: game.id,
                    name: `${game.homeTeamCode} vs ${game.awayTeamCode} - ${new Date(game.gameDate).toLocaleDateString('tr-TR')}`,
                    code: game.id
                }));
                setGames(gameList);
            } else if (type === 'Player') {
                const response = await api.getPlayerOverall();
                const uniquePlayers = [];
                const seen = new Set();
                response.data.forEach(player => {
                    if (!seen.has(player.playerName)) {
                        seen.add(player.playerName);
                        uniquePlayers.push({
                            id: player.playerName,
                            name: player.playerName,
                            code: player.playerName
                        });
                    }
                });
                setPlayers(uniquePlayers.sort((a, b) => a.name.localeCompare(b.name)));
            }
        } catch (error) {
            console.error('Error loading options:', error);
        } finally {
            setLoadingOptions(false);
        }
    };

    const handleOpenDialog = (note = null) => {
        if (note) {
            setEditingNote(note);
            setNoteContent(note.content);
            setNoteType(note.noteType);
            setReferenceId(note.referenceId);
            setReferenceName(note.referenceName || '');
        } else {
            setEditingNote(null);
            setNoteContent('');
            setNoteType('Team');
            setReferenceId('');
            setReferenceName('');
            loadOptions('Team');
        }
        setOpenDialog(true);
    };

    const handleNoteTypeChange = (newType) => {
        setNoteType(newType);
        setReferenceId('');
        setReferenceName('');
        setSearchQuery('');
        loadOptions(newType);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingNote(null);
        setNoteContent('');
        setNoteType('Team');
        setReferenceId('');
        setReferenceName('');
        setSearchQuery('');
        setError('');
    };

    const handleSave = async () => {
        if (!noteContent.trim()) {
            setError('Not içeriği boş olamaz');
            return;
        }

        if (!editingNote && !referenceId.trim()) {
            setError('Lütfen bir seçim yapın');
            return;
        }

        try {
            if (editingNote) {
                await api.updateNote(editingNote.id, { content: noteContent });
            } else {
                await api.createNote({
                    content: noteContent,
                    noteType,
                    referenceId: referenceId.trim(),
                    referenceName: referenceName.trim() || referenceId.trim()
                });
            }
            handleCloseDialog();
            loadNotes();
        } catch (error) {
            setError('Not kaydedilirken hata oluştu');
        }
    };

    const handleSelectOption = (option) => {
        setReferenceId(option.code);
        setReferenceName(option.name);
    };

    const getOptions = () => {
        let options = [];
        switch (noteType) {
            case 'Team': options = teams; break;
            case 'Game': options = games; break;
            case 'Player': options = players; break;
            default: return [];
        }
        
        // Filter by search query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            return options.filter(option => 
                option.name.toLowerCase().includes(query) ||
                option.code.toLowerCase().includes(query)
            );
        }
        
        return options;
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Bu notu silmek istediğinize emin misiniz?')) {
            return;
        }

        try {
            await api.deleteNote(id);
            loadNotes();
        } catch (error) {
            setError('Not silinirken hata oluştu');
        }
    };

    const handlePositionChange = useCallback(async (noteId, x, y) => {
        // Optimistically update position
        setNotes(prevNotes => 
            prevNotes.map(note => 
                note.id === noteId 
                    ? { ...note, positionX: x, positionY: y }
                    : note
            )
        );

        // Debounce: only save after user stops dragging
        if (savingPosition.has(noteId)) return;
        
        setSavingPosition(prev => new Set(prev).add(noteId));
        
        try {
            await api.updateNotePosition(noteId, x, y);
        } catch (error) {
            console.error('Failed to save position:', error);
            // Reload notes on error to get correct positions
            loadNotes();
        } finally {
            setTimeout(() => {
                setSavingPosition(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(noteId);
                    return newSet;
                });
            }, 500);
        }
    }, [savingPosition]);

    const handleNoteClick = (note) => {
        switch (note.noteType) {
            case 'Team':
                navigate(`/team/${note.referenceId}`);
                break;
            case 'Game':
                navigate(`/game/${note.referenceId}`);
                break;
            case 'Player':
                navigate(`/player/${note.referenceId}`);
                break;
        }
    };

    if (loading) {
        return (
            <Container sx={{ mt: 4, textAlign: 'center' }}>
                <CircularProgress />
            </Container>
        );
    }

    return (
        <Container maxWidth={false} sx={{ mt: 4, mb: 4, px: 2 }}>
            <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
                        Notlarım
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenDialog()}
                        sx={{ bgcolor: '#1a237e', '&:hover': { bgcolor: '#283593' } }}
                    >
                        Yeni Not
                    </Button>
                </Box>

                {error && (
                    <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}
            </Paper>

            {/* Interactive Board */}
            <Paper
                id="notes-board"
                elevation={2}
                sx={{
                    position: 'relative',
                    minHeight: 'calc(100vh - 300px)',
                    height: '800px',
                    width: '100%',
                    background: 'linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%)',
                    backgroundImage: 'radial-gradient(circle, #ddd 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                    overflow: 'hidden',
                    border: '2px dashed #ccc',
                    borderRadius: 2
                }}
            >
                {notes.length === 0 ? (
                    <Box sx={{ 
                        position: 'absolute', 
                        top: '50%', 
                        left: '50%', 
                        transform: 'translate(-50%, -50%)',
                        textAlign: 'center'
                    }}>
                        <Typography variant="h6" color="text.secondary">
                            Henüz notunuz yok
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Yeni not eklemek için yukarıdaki butona tıklayın
                        </Typography>
                    </Box>
                ) : (
                    notes.map((note) => (
                        <DraggableStickyNote
                            key={note.id}
                            note={note}
                            onEdit={handleOpenDialog}
                            onDelete={handleDelete}
                            onClick={null}
                            onPositionChange={handlePositionChange}
                        />
                    ))
                )}
            </Paper>

            {/* Create/Edit Dialog */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editingNote ? 'Notu Düzenle' : 'Yeni Not'}
                </DialogTitle>
                <DialogContent>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
                    )}
                    
                    {!editingNote && (
                        <>
                            <FormControl fullWidth sx={{ mt: 2, mb: 2 }}>
                                <InputLabel>Not Tipi</InputLabel>
                                <Select
                                    value={noteType}
                                    label="Not Tipi"
                                    onChange={(e) => handleNoteTypeChange(e.target.value)}
                                >
                                    <MenuItem value="Team">Takım</MenuItem>
                                    <MenuItem value="Game">Maç</MenuItem>
                                    <MenuItem value="Player">Oyuncu</MenuItem>
                                </Select>
                            </FormControl>
                            
                            <TextField
                                fullWidth
                                label="Ara"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={`${noteType === 'Team' ? 'Takım' : noteType === 'Game' ? 'Maç' : 'Oyuncu'} ara...`}
                                sx={{ mb: 2 }}
                                size="small"
                            />
                            
                            {loadingOptions ? (
                                <Box sx={{ textAlign: 'center', py: 2 }}>
                                    <CircularProgress size={24} />
                                </Box>
                            ) : (
                                <Box sx={{ mb: 2, maxHeight: 200, overflow: 'auto', border: '1px solid #e0e0e0', borderRadius: 1 }}>
                                    <List dense>
                                        {getOptions().length === 0 ? (
                                            <ListItem>
                                                <ListItemText 
                                                    primary={searchQuery ? "Sonuç bulunamadı" : "Veri bulunamadı"} 
                                                    secondary={searchQuery ? "Arama kriterinizi değiştirmeyi deneyin" : "Lütfen daha sonra tekrar deneyin"} 
                                                />
                                            </ListItem>
                                        ) : (
                                            getOptions().map((option) => (
                                                <ListItemButton
                                                    key={option.id}
                                                    selected={referenceId === option.code}
                                                    onClick={() => handleSelectOption(option)}
                                                    sx={{
                                                        '&.Mui-selected': {
                                                            bgcolor: '#e3f2fd',
                                                            '&:hover': { bgcolor: '#bbdefb' }
                                                        }
                                                    }}
                                                >
                                                    <ListItemText 
                                                        primary={option.name}
                                                        secondary={noteType === 'Game' ? option.code : undefined}
                                                    />
                                                </ListItemButton>
                                            ))
                                        )}
                                    </List>
                                </Box>
                            )}
                            
                            {referenceId && (
                                <Alert severity="info" sx={{ mb: 2 }}>
                                    Seçili: <strong>{referenceName || referenceId}</strong>
                                </Alert>
                            )}
                        </>
                    )}
                    
                    <TextField
                        fullWidth
                        multiline
                        rows={6}
                        label="Not İçeriği"
                        value={noteContent}
                        onChange={(e) => setNoteContent(e.target.value)}
                        placeholder="Notunuzu buraya yazın..."
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>İptal</Button>
                    <Button onClick={handleSave} variant="contained" sx={{ bgcolor: '#1a237e' }}>
                        Kaydet
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
}
