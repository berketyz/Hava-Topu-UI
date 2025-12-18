import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Paper, Typography, TextField, Button, IconButton,
    Dialog, DialogTitle, DialogContent, DialogActions, Alert
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import DraggableStickyNote from './DraggableStickyNote';

export default function NotesSection({ noteType, referenceId, referenceName }) {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingNote, setEditingNote] = useState(null);
    const [noteContent, setNoteContent] = useState('');
    const [error, setError] = useState('');
    const [savingPosition, setSavingPosition] = useState(new Set());

    const loadNotes = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.getNotesByReference(noteType, referenceId);
            setNotes(response.data);
        } catch (error) {
            console.error('Error loading notes:', error);
        } finally {
            setLoading(false);
        }
    }, [noteType, referenceId]);

    useEffect(() => {
        if (isAuthenticated && referenceId) {
            loadNotes();
        }
    }, [isAuthenticated, referenceId, loadNotes]);

    const handleOpenDialog = (note = null) => {
        if (note) {
            setEditingNote(note);
            setNoteContent(note.content);
        } else {
            setEditingNote(null);
            setNoteContent('');
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingNote(null);
        setNoteContent('');
        setError('');
    };

    const handleSave = async () => {
        if (!noteContent.trim()) {
            setError('Not içeriği boş olamaz');
            return;
        }

        try {
            if (editingNote) {
                await api.updateNote(editingNote.id, { content: noteContent });
            } else {
                await api.createNote({
                    content: noteContent,
                    noteType,
                    referenceId,
                    referenceName
                });
            }
            handleCloseDialog();
            loadNotes();
        } catch (error) {
            setError('Not kaydedilirken hata oluştu');
        }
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
        setNotes(prevNotes => 
            prevNotes.map(note => 
                note.id === noteId 
                    ? { ...note, positionX: x, positionY: y }
                    : note
            )
        );

        if (savingPosition.has(noteId)) return;
        
        setSavingPosition(prev => new Set(prev).add(noteId));
        
        try {
            await api.updateNotePosition(noteId, x, y);
        } catch (error) {
            console.error('Failed to save position:', error);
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

    if (!isAuthenticated) {
        return null;
    }

    return (
        <Box sx={{ mt: 4, position: 'relative', minHeight: '400px' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1a237e' }}>
                    Notlarım
                </Typography>
                <Button
                    variant="outlined"
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                    sx={{ borderColor: '#1a237e', color: '#1a237e' }}
                >
                    Not Ekle
                </Button>
            </Box>

            {notes.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                    Henüz notunuz yok
                </Typography>
            ) : (
                <Box
                    id={`notes-section-${referenceId}`}
                    sx={{
                        position: 'relative',
                        minHeight: '400px',
                        width: '100%'
                    }}
                >
                    {notes.map((note) => (
                        <DraggableStickyNote
                            key={note.id}
                            note={note}
                            onEdit={handleOpenDialog}
                            onDelete={handleDelete}
                            onClick={() => handleNoteClick(note)}
                            onPositionChange={handlePositionChange}
                            boardId={`notes-section-${referenceId}`}
                        />
                    ))}
                </Box>
            )}

            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editingNote ? 'Notu Düzenle' : 'Yeni Not'}
                </DialogTitle>
                <DialogContent>
                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
                    )}
                    <TextField
                        fullWidth
                        multiline
                        rows={4}
                        label="Not İçeriği"
                        value={noteContent}
                        onChange={(e) => setNoteContent(e.target.value)}
                        sx={{ mt: 1 }}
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
        </Box>
    );
}
