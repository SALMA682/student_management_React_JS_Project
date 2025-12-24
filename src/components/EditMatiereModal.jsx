import React, { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';

function EditMatiereModal({ open, onClose, matiere, onEdited }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setName(matiere ? matiere.name : '');
    setCode(matiere ? matiere.code || '' : '');
  }, [matiere]);

  const handleEdit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`http://localhost:8010/api/courses/${matiere._id || matiere.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, code }),
      });
      if (!res.ok) throw new Error('Erreur lors de la modification');
      const updated = await res.json();
      onEdited && onEdited(updated);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth
      PaperProps={{ style: { backgroundColor: '#1e1e1e', color: '#e0e0e0' } }}
    >
      <DialogTitle style={{ color: '#61dafb', fontWeight: 'bold' }}>Modifier la matière</DialogTitle>
      <DialogContent>
        <form id="edit-matiere-form" onSubmit={handleEdit} style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 8 }}>
          <TextField
            label="Nom de la matière"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            fullWidth
            InputLabelProps={{ style: { color: '#61dafb' } }}
            sx={{ input: { color: '#e0e0e0' } }}
          />
          <TextField
            label="Code"
            value={code}
            onChange={e => setCode(e.target.value)}
            fullWidth
            InputLabelProps={{ style: { color: '#61dafb' } }}
            sx={{ input: { color: '#e0e0e0' } }}
          />
          {error && <div style={{ color: 'red' }}>{error}</div>}
        </form>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} sx={{ color: '#61dafb' }}>Annuler</Button>
        <Button type="submit" form="edit-matiere-form" variant="contained" disabled={loading} sx={{ backgroundColor: '#61dafb', color: '#000', fontWeight: 600 }}>
          {loading ? 'Modification...' : 'Modifier'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default EditMatiereModal;
