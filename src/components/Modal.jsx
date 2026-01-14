import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

function Modal({ open, onClose, title, data, columns, onDeleteNote }) {
  const [deleteIdx, setDeleteIdx] = React.useState(null);
  const [deleting, setDeleting] = React.useState(false);
  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        style: {
          backgroundColor: '#1e1e1e',
          color: '#e0e0e0'
        }
      }}
    >
      <DialogTitle style={{ color: '#61dafb', fontWeight: 'bold' }}>
        {title}
      </DialogTitle>
      <DialogContent>
        {Array.isArray(data) && data.length > 0 ? (
          <TableContainer component={Paper} style={{ marginTop: '16px', backgroundColor: '#2a2a2a' }}>
            <Table size="small">
              <TableHead>
                <TableRow style={{ backgroundColor: '#333' }}>
                  {columns.map((column) => (
                    <TableCell 
                      key={column.key}
                      style={{ color: '#61dafb', fontWeight: 'bold' }}
                    >
                      {column.label}
                    </TableCell>
                  ))}
                  {onDeleteNote && <TableCell style={{ color: '#ff5252', fontWeight: 'bold' }}>Action</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((row, index) => (
                  <TableRow key={index} style={{ borderBottom: '1px solid #444' }}>
                    {columns.map((column) => (
                      <TableCell key={column.key} style={{ color: '#e0e0e0' }}>
                        {column.format 
                          ? column.format(row[column.key]) 
                          : row[column.key]
                        }
                      </TableCell>
                    ))}
                    {onDeleteNote && (
                      <TableCell>
                        <Button
                          variant="contained"
                          size="small"
                          sx={{ backgroundColor: '#ff5252', color: '#fff', fontWeight: 600, borderRadius: 2, textTransform: 'none', fontSize: 14, '&:hover': { backgroundColor: '#d32f2f' } }}
                          onClick={() => setDeleteIdx(index)}
                          disabled={deleting}
                        >
                          Supprimer
                        </Button>
                        {deleteIdx === index && (
                          <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.4)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ background: '#222', padding: 32, borderRadius: 12, minWidth: 320, boxShadow: '0 2px 16px #0008', color: '#fff' }}>
                              <h3 style={{ color: '#ff5252', marginBottom: 16 }}>Confirmer la suppression</h3>
                              <p>Voulez-vous vraiment supprimer cette note ?</p>
                              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16, marginTop: 24 }}>
                                <Button onClick={() => setDeleteIdx(null)} sx={{ color: '#61dafb', fontWeight: 600 }}>Annuler</Button>
                                <Button
                                  onClick={async () => {
                                    setDeleting(true);
                                    await onDeleteNote(row, index);
                                    setDeleting(false);
                                    setDeleteIdx(null);
                                  }}
                                  sx={{ background: '#ff5252', color: '#fff', fontWeight: 600, borderRadius: 2, px: 3, '&:hover': { background: '#d32f2f' } }}
                                >
                                  Supprimer
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <p style={{ color: '#888', marginTop: '16px' }}>Aucune donnée disponible</p>
        )}
      </DialogContent>
      <DialogActions>
        <Button 
          onClick={onClose}
          style={{ color: '#61dafb' }}
        >
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default Modal;
