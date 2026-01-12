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
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';

const API_BASE_URL = 'http://localhost:8010/api';

function Modal({ open, onClose, title, data, columns, onDeleteNote, studentData }) {
  const [deleteIdx, setDeleteIdx] = React.useState(null);
  const [deleting, setDeleting] = React.useState(false);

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
      <DialogTitle style={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.5rem' }}>
        {title}
      </DialogTitle>
      <DialogContent>
        {/* Section Informations Étudiant */}
        {studentData && (
          <Box sx={{ marginBottom: '24px' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
              <Avatar
                src={studentData.photo ? `${API_BASE_URL}${studentData.photo}` : ''}
                alt={`${studentData.firstname} ${studentData.lastname}`}
                sx={{ 
                  width: 80, 
                  height: 80, 
                  border: '3px solid #61dafb',
                  fontSize: '2rem'
                }}
              >
                {!studentData.photo && studentData.firstname && studentData.lastname && 
                  `${studentData.firstname[0]}${studentData.lastname[0]}`}
              </Avatar>
              
              <Box>
                <Typography variant="h6" sx={{ color: '#61dafb', fontWeight: 'bold' }}>
                  {studentData.firstname} {studentData.lastname}
                </Typography>
                <Typography variant="body2" sx={{ color: '#888' }}>
                  ID: {studentData.id}
                </Typography>
              </Box>
            </Box>

            {/* Adresse */}
            {studentData.address && (
              <Box sx={{ 
                backgroundColor: '#2a2a2a', 
                padding: '16px', 
                borderRadius: '8px',
                border: '1px solid #444',
                marginBottom: '20px'
              }}>
                <Typography variant="subtitle1" sx={{ color: '#61dafb', fontWeight: 'bold', marginBottom: '8px' }}>
                  📍 Adresse
                </Typography>
                <Typography variant="body2" sx={{ color: '#e0e0e0', marginBottom: '4px' }}>
                  {studentData.address.street || 'Non renseignée'}
                </Typography>
                <Typography variant="body2" sx={{ color: '#e0e0e0' }}>
                  {studentData.address.zipCode && `${studentData.address.zipCode} `}
                  {studentData.address.city || ''}
                  {studentData.address.country && `, ${studentData.address.country}`}
                </Typography>
              </Box>
            )}

            <Divider sx={{ marginY: '20px', backgroundColor: '#444' }} />
          </Box>
        )}

        {/* Section Tableau des Notes avec Professeurs */}
        <Typography variant="h6" sx={{ color: '#61dafb', fontWeight: 'bold', marginBottom: '12px' }}>
          📚 Matières, Notes et Professeurs
        </Typography>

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
                  <TableCell style={{ color: '#61dafb', fontWeight: 'bold' }}>👨‍🏫 Professeur</TableCell>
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
                    {/* Colonne Professeur */}
                    <TableCell style={{ color: '#e0e0e0' }}>
                      {row.professor ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <Avatar
                            sx={{ width: 28, height: 28, backgroundColor: '#61dafb', color: '#000', fontSize: '0.75rem' }}
                          >
                            {row.professor.firstname && row.professor.lastname && 
                              `${row.professor.firstname[0]}${row.professor.lastname[0]}`}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" sx={{ color: '#e0e0e0', fontWeight: 600 }}>
                              {row.professor.firstname} {row.professor.lastname}
                            </Typography>
                            {row.professor.email && (
                              <Typography variant="caption" sx={{ color: '#888' }}>
                                {row.professor.email}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      ) : (
                        <Typography variant="body2" sx={{ color: '#888' }}>Non assigné</Typography>
                      )}
                    </TableCell>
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
          <p style={{ color: '#888', marginTop: '16px' }}>Aucune note disponible</p>
        )}
      </DialogContent>
      <DialogActions>
        <Button 
          onClick={onClose}
          style={{ color: '#61dafb', fontWeight: 'bold' }}
        >
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default Modal;