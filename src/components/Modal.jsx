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

function Modal({ open, onClose, title, data, columns, onDeleteNote, studentData }) {
  const [deleteIdx, setDeleteIdx] = React.useState(null);
  const [deleting, setDeleting] = React.useState(false);
  
  // Debug: afficher les données de l'étudiant dans la console
  React.useEffect(() => {
    if (studentData && open) {
      console.log('📋 Données étudiant dans le modal:', studentData);
      console.log('📸 Photo path:', studentData.photo);
      console.log('🏠 Adresse:', studentData.address);
    }
  }, [studentData, open]);
  
  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="md"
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
        {/* Photo et Adresse de l'étudiant */}
        {studentData && (
          <div style={{ 
            display: 'flex', 
            gap: '30px', 
            marginBottom: '20px', 
            padding: '20px', 
            backgroundColor: '#2a2a2a', 
            borderRadius: '8px',
            alignItems: 'center'
          }}>
            {/* Photo */}
            <div style={{ textAlign: 'center' }}>
              {studentData.photo ? (
                <img 
                  src={`http://localhost:8010${studentData.photo}`}
                  alt={`${studentData.firstname} ${studentData.lastname}`}
                  style={{ 
                    width: '120px', 
                    height: '120px', 
                    borderRadius: '50%', 
                    objectFit: 'cover',
                    border: '3px solid #61dafb'
                  }}
                  onLoad={() => {
                    console.log('✅ Photo chargée avec succès dans le modal!');
                  }}
                  onError={(e) => {
                    console.error('❌ ERREUR chargement photo dans modal!');
                    console.error('URL tentée:', `http://localhost:8010${studentData.photo}`);
                    console.error('Photo path brut:', studentData.photo);
                  }}
                />
              ) : (
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  backgroundColor: '#61dafb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2.5rem',
                  fontWeight: 'bold',
                  color: '#000',
                  border: '3px solid #61dafb'
                }}>
                  {studentData.firstname?.[0]}{studentData.lastname?.[0]}
                </div>
              )}
              <p style={{ marginTop: '8px', color: '#888', fontSize: '0.85rem' }}>
                {studentData.photo ? 'Photo de profil' : 'Aucune photo'}
              </p>
            </div>

            {/* Adresse */}
            <div style={{ flex: 1 }}>
              <h3 style={{ color: '#61dafb', marginBottom: '10px', fontSize: '1.1rem' }}>Adresse:</h3>
              {studentData.address && (studentData.address.street || studentData.address.city || studentData.address.zipCode || studentData.address.country) ? (
                <div style={{ color: '#ccc', fontSize: '0.95rem' }}>
                  {studentData.address.street && <p style={{ margin: '4px 0' }}>{studentData.address.street}</p>}
                  {(studentData.address.zipCode || studentData.address.city) && (
                    <p style={{ margin: '4px 0' }}>{studentData.address.zipCode} {studentData.address.city}</p>
                  )}
                  {studentData.address.country && <p style={{ margin: '4px 0' }}>{studentData.address.country}</p>}
                </div>
              ) : (
                <p style={{ color: '#888', fontStyle: 'italic', fontSize: '0.9rem' }}>Aucune adresse renseignée</p>
              )}
            </div>
          </div>
        )}

        {/* Notes */}
        <h3 style={{ color: '#61dafb', marginTop: '10px', marginBottom: '10px' }}>Notes:</h3>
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
