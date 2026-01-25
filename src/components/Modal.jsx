import React from 'react';
import { Box } from '@mui/material';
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

function Modal({ open, onClose, title, data, columns, onDeleteNote, studentData }) {
  const [deleteIdx, setDeleteIdx] = React.useState(null);
  const [deleting, setDeleting] = React.useState(false);

  // Debug: afficher les données de l'étudiant dans la console
  React.useEffect(() => {
    if (studentData && open) {
      console.log('📋 Données étudiant dans le modal:', studentData);
    }
  }, [studentData, open]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: 'background.paper',
          color: 'text.primary'
        }
      }}
    >
      <DialogTitle sx={{ color: 'primary.main', fontWeight: 'bold' }}>
        {title}
      </DialogTitle>
      <DialogContent>
        {/* Photo et Adresse de l'étudiant */}
        {studentData && (
          <Box sx={{
            display: 'flex',
            gap: '30px',
            marginBottom: '20px',
            padding: '20px',
            bgcolor: 'background.default',
            borderRadius: '8px',
            alignItems: 'center',
            border: '1px solid',
            borderColor: 'divider'
          }}>
            {/* Photo */}
            <Box sx={{ textAlign: 'center' }}>
              {studentData.photo ? (
                <img
                  src={`http://localhost:8010${studentData.photo}`}
                  alt={`${studentData.firstname} ${studentData.lastname}`}
                  style={{
                    width: '120px',
                    height: '120px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '3px solid',
                    borderColor: 'primary.main'
                  }}
                />
              ) : (
                <Box sx={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2.5rem',
                  fontWeight: 'bold',
                  color: '#000',
                  border: '3px solid',
                  borderColor: 'primary.main'
                }}>
                  {studentData.firstname?.[0]}{studentData.lastname?.[0]}
                </Box>
              )}
              <Box sx={{ mt: 1, color: 'text.secondary', fontSize: '0.85rem' }}>
                {studentData.photo ? 'Photo de profil' : 'Aucune photo'}
              </Box>
            </Box>

            {/* Adresse */}
            <Box sx={{ flex: 1 }}>
              <Box sx={{ color: 'primary.main', mb: 1, fontSize: '1.1rem', fontWeight: 'bold' }}>Adresse:</Box>
              {studentData.address && (studentData.address.street || studentData.address.city || studentData.address.zipCode || studentData.address.country) ? (
                <Box sx={{ color: 'text.secondary', fontSize: '0.95rem' }}>
                  {studentData.address.street && <Box sx={{ my: 0.5 }}>{studentData.address.street}</Box>}
                  {(studentData.address.zipCode || studentData.address.city) && (
                    <Box sx={{ my: 0.5 }}>{studentData.address.zipCode} {studentData.address.city}</Box>
                  )}
                  {studentData.address.country && <Box sx={{ my: 0.5 }}>{studentData.address.country}</Box>}
                </Box>
              ) : (
                <Box sx={{ color: 'text.secondary', fontStyle: 'italic', fontSize: '0.9rem' }}>Aucune adresse renseignée</Box>
              )}
            </Box>
          </Box>
        )}

        {/* Notes */}
        <Box sx={{ color: 'primary.main', mt: 2, mb: 1, fontWeight: 'bold', fontSize: '1.1rem' }}>Notes:</Box>
        {Array.isArray(data) && data.length > 0 ? (
          <TableContainer component={Paper} sx={{ mt: 1, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'action.hover' }}>
                  {columns.map((column) => (
                    <TableCell
                      key={column.key}
                      sx={{ color: 'primary.main', fontWeight: 'bold' }}
                    >
                      {column.label}
                    </TableCell>
                  ))}
                  {onDeleteNote && <TableCell sx={{ color: 'error.main', fontWeight: 'bold' }}>Action</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((row, index) => (
                  <TableRow key={index} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
                    {columns.map((column) => (
                      <TableCell key={column.key} sx={{ color: 'text.primary' }}>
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
                          sx={{ bgcolor: 'error.main', color: '#fff', '&:hover': { bgcolor: 'error.dark' } }}
                          onClick={() => setDeleteIdx(index)}
                          disabled={deleting}
                        >
                          Supprimer
                        </Button>
                        {deleteIdx === index && (
                          <Box sx={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.4)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Box sx={{ bgcolor: 'background.paper', p: 4, borderRadius: 3, minWidth: 320, border: '1px solid', borderColor: 'divider' }}>
                              <Box sx={{ color: 'error.main', mb: 2, fontWeight: 'bold' }}>Confirmer la suppression</Box>
                              <Box sx={{ color: 'text.primary', mb: 3 }}>Voulez-vous vraiment supprimer cette note ?</Box>
                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                <Button onClick={() => setDeleteIdx(null)}>Annuler</Button>
                                <Button
                                  onClick={async () => {
                                    setDeleting(true);
                                    await onDeleteNote(row, index);
                                    setDeleting(false);
                                    setDeleteIdx(null);
                                  }}
                                  variant="contained"
                                  sx={{ bgcolor: 'error.main', color: '#fff', '&:hover': { bgcolor: 'error.dark' } }}
                                >
                                  Supprimer
                                </Button>
                              </Box>
                            </Box>
                          </Box>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Box sx={{ color: 'text.secondary', mt: 2 }}>Aucune donnée disponible</Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button
          onClick={onClose}
          sx={{ color: 'primary.main' }}
        >
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default Modal;
