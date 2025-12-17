import { useEffect, useState } from 'react';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { Box, LinearProgress, alpha } from '@mui/material';

export default function StatsTable({ fetchFunction, columns }) {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        fetchFunction()
            .then(res => setRows(res.data))
            .catch(err => console.error("Veri çekme hatası:", err))
            .finally(() => setLoading(false));
    }, [fetchFunction]);

    return (
        <Box sx={{ 
            height: 750, 
            width: '100%', 
            mt: 3,
            // --- TABLO TASARIMI (CSS) ---
            '& .MuiDataGrid-root': {
                border: 'none',
                backgroundColor: '#fff',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                borderRadius: 2,
            },
            '& .MuiDataGrid-columnHeaders': {
                backgroundColor: '#f5f5f5', // Başlık arka planı
                color: '#1a237e', // Başlık yazı rengi
                fontSize: '0.95rem',
                fontWeight: 'bold',
                borderBottom: '2px solid #1a237e',
            },
            '& .MuiDataGrid-cell': {
                borderBottom: '1px solid #f0f0f0',
                fontSize: '0.9rem',
            },
            // Zebra (Striped) Satırlar
            '& .MuiDataGrid-row:nth-of-type(even)': {
                backgroundColor: alpha('#1a237e', 0.04),
            },
            '& .MuiDataGrid-row:hover': {
                backgroundColor: alpha('#1a237e', 0.1), // Hover rengi
            }
        }}>
            <DataGrid
                rows={rows}
                columns={columns}
                loading={loading}
                slots={{ toolbar: GridToolbar, loadingOverlay: LinearProgress }}
                slotProps={{
                    toolbar: { 
                        showQuickFilter: true,
                        quickFilterProps: { debounceMs: 500 }
                    },
                }}
                initialState={{
                    pagination: { paginationModel: { pageSize: 50 } },
                    sorting: { sortModel: [{ field: 'ptsAvg', sort: 'desc' }] }
                }}
                pageSizeOptions={[25, 50, 100]}
                disableRowSelectionOnClick
                rowHeight={45} // Satır yüksekliği arttırıldı (ferah görünüm)
            />
        </Box>
    );
}