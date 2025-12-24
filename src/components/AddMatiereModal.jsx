import React, { useState } from "react";
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';

const API_BASE_URL = "http://localhost:8010/api";

function AddMatiereModal({ open, onClose, onAdded }) {
  const [nom, setNom] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nom })
      });
      if (!res.ok) throw new Error("Erreur lors de l'ajout");
      setNom("");
      onAdded && onAdded();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle style={{ color: '#61dafb', fontWeight: 'bold' }}>Ajouter une matière</DialogTitle>
      <DialogContent>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 8 }}>
          <label style={{ fontWeight: 500, color: '#e0e0e0' }}>
            Nom de la matière :
            <input
              type="text"
              value={nom}
              onChange={e => setNom(e.target.value)}
              required
              style={{ marginLeft: 8, padding: 8, borderRadius: 4, border: '1px solid #61dafb', background: '#222', color: '#e0e0e0', fontSize: 16, width: '80%' }}
            />
          </label>
          {error && <div style={{ color: "#ff5252", fontWeight: 500 }}>{error}</div>}
          <DialogActions>
            <Button onClick={onClose} sx={{ color: '#61dafb', fontWeight: 600 }}>Annuler</Button>
            <Button type="submit" disabled={loading || !nom} sx={{ background: '#61dafb', color: '#222', fontWeight: 600, borderRadius: 2, px: 3 }}>
              {loading ? "Ajout..." : "Ajouter"}
            </Button>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default AddMatiereModal;
