import { useState, useRef, useEffect } from 'react';
import { Paper, Typography, Box, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

export default function DraggableStickyNote({ 
    note, 
    onEdit, 
    onDelete, 
    onClick,
    onPositionChange,
    boardId = 'notes-board'
}) {
    const [isDragging, setIsDragging] = useState(false);
    const [position, setPosition] = useState({ x: note.positionX || 0, y: note.positionY || 0 });
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [hasDragged, setHasDragged] = useState(false);
    const [mouseDownPos, setMouseDownPos] = useState({ x: 0, y: 0 });
    const noteRef = useRef(null);
    const colors = [
        'linear-gradient(135deg, #fff9c4 0%, #fff59d 100%)', // Yellow
        'linear-gradient(135deg, #c8e6c9 0%, #a5d6a7 100%)', // Green
        'linear-gradient(135deg, #bbdefb 0%, #90caf9 100%)', // Blue
        'linear-gradient(135deg, #f8bbd0 0%, #f48fb1 100%)', // Pink
        'linear-gradient(135deg, #d1c4e9 0%, #b39ddb 100%)', // Purple
    ];
    
    const rotation = (note.id % 5) * 2 - 4; // -4 to 4 degrees rotation
    const colorIndex = note.id % colors.length;
    const backgroundColor = colors[colorIndex];

    useEffect(() => {
        setPosition({ x: note.positionX || 0, y: note.positionY || 0 });
    }, [note.positionX, note.positionY]);

    const handleMouseDown = (e) => {
        if (e.target.closest('button') || e.target.closest('svg')) {
            return; // Don't start drag if clicking on buttons
        }
        
        setHasDragged(false);
        setMouseDownPos({ x: e.clientX, y: e.clientY });
        setIsDragging(true);
        const rect = noteRef.current.getBoundingClientRect();
        setDragOffset({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
        e.preventDefault();
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;

        // Check if mouse actually moved (dragged) vs just clicked
        const moveDistance = Math.sqrt(
            Math.pow(e.clientX - mouseDownPos.x, 2) + 
            Math.pow(e.clientY - mouseDownPos.y, 2)
        );
        
        if (moveDistance > 5) { // 5px threshold
            setHasDragged(true);
        }

        const board = document.getElementById(boardId);
        if (!board) return;

        const boardRect = board.getBoundingClientRect();
        const newX = e.clientX - boardRect.left - dragOffset.x;
        const newY = e.clientY - boardRect.top - dragOffset.y;

        // Constrain to board boundaries
        const maxX = boardRect.width - 250; // Note width
        const maxY = boardRect.height - 200; // Note height
        
        const constrainedX = Math.max(0, Math.min(newX, maxX));
        const constrainedY = Math.max(0, Math.min(newY, maxY));

        setPosition({ x: constrainedX, y: constrainedY });
    };

    const handleMouseUp = (e) => {
        if (isDragging) {
            const wasDragging = hasDragged;
            setIsDragging(false);
            
            // Only save position if user actually dragged
            if (wasDragging && onPositionChange) {
                onPositionChange(note.id, position.x, position.y);
            }
            
            // Only navigate if user clicked (didn't drag) and onClick is provided
            if (!wasDragging && onClick) {
                // Small delay to ensure drag state is cleared
                setTimeout(() => {
                    onClick();
                }, 10);
            }
            
            setHasDragged(false);
        }
    };

    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
            };
        }
    }, [isDragging, dragOffset, mouseDownPos, hasDragged, position, note.id, onPositionChange, onClick]);

    const getNoteTypeLabel = (type) => {
        switch (type) {
            case 'Team': return 'Takım';
            case 'Game': return 'Maç';
            case 'Player': return 'Oyuncu';
            default: return type;
        }
    };

    return (
        <Paper
            ref={noteRef}
            elevation={isDragging ? 8 : 3}
            onMouseDown={handleMouseDown}
            sx={{
                position: 'absolute',
                left: `${position.x}px`,
                top: `${position.y}px`,
                width: 250,
                minHeight: 200,
                maxHeight: 300,
                p: 2,
                background: backgroundColor,
                cursor: isDragging ? 'grabbing' : 'grab',
                transform: `rotate(${rotation}deg)`,
                transition: isDragging ? 'none' : 'transform 0.2s, box-shadow 0.2s',
                zIndex: isDragging ? 1000 : 1,
                '&:hover': {
                    transform: `rotate(${rotation * 0.5}deg) scale(1.05)`,
                    boxShadow: 6,
                    zIndex: 100
                },
                display: 'flex',
                flexDirection: 'column'
            }}
        >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <DragIndicatorIcon sx={{ fontSize: 16, color: '#5d4037', opacity: 0.5 }} />
                    <Typography variant="caption" sx={{ fontWeight: 'bold', color: '#5d4037' }}>
                        {getNoteTypeLabel(note.noteType)}
                    </Typography>
                </Box>
                <Box>
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit(note);
                        }}
                        sx={{ color: '#5d4037', '&:hover': { bgcolor: 'rgba(93, 64, 55, 0.1)' } }}
                    >
                        <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(note.id);
                        }}
                        sx={{ color: '#d32f2f', '&:hover': { bgcolor: 'rgba(211, 47, 47, 0.1)' } }}
                    >
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Box>
            </Box>

            {note.referenceName && (
                <Typography 
                    variant="subtitle2" 
                    sx={{ 
                        mb: 1, 
                        color: '#5d4037', 
                        fontWeight: 'bold',
                        fontSize: '0.85rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                    }}
                >
                    {note.referenceName}
                </Typography>
            )}

            <Typography 
                variant="body2" 
                sx={{ 
                    color: '#3e2723', 
                    whiteSpace: 'pre-wrap',
                    flexGrow: 1,
                    overflow: 'auto',
                    fontSize: '0.9rem',
                    lineHeight: 1.4
                }}
            >
                {note.content}
            </Typography>

            <Box sx={{ mt: 'auto', pt: 1 }}>
                <Typography variant="caption" sx={{ color: '#8d6e63', fontSize: '0.7rem' }}>
                    {new Date(note.createdAt).toLocaleDateString('tr-TR')}
                    {note.updatedAt !== note.createdAt && ' (Güncellendi)'}
                </Typography>
            </Box>
        </Paper>
    );
}

