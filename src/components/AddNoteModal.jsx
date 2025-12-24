import React, { useState, useEffect } from "react";
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import './AddCourseForm.css'; // Pour la couleur du bouton et du formulaire

const API_BASE_URL = "http://localhost:8010/api";

function AddNoteModal({ open, onClose, onAdded, students, courses }) {
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [grade, setGrade] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setStudentId("");
      setCourseId("");
      setGrade("");
      setError(null);
    }
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/grades`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student: studentId,
          course: courseId,
          grade: parseFloat(grade),
          date: new Date()
        })
      });
      if (!res.ok) throw new Error("Erreur lors de l'ajout de la note");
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
      <DialogTitle style={{ color: '#61dafb', fontWeight: 'bold' }}>Ajouter une note</DialogTitle>
      <DialogContent>
        <form onSubmit={handleSubmit} className="add-course-form">
          <TextField
            select
            label="Étudiant"
            value={studentId}
            onChange={e => setStudentId(e.target.value)}
            required
            fullWidth
            margin="normal"
          >
            {students.map(s => (
              <MenuItem key={s._id || s.id} value={s._id || s.id}>
                {s.firstName || s.firstname} {s.lastName || s.lastname}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Matière"
            value={courseId}
            onChange={e => setCourseId(e.target.value)}
            required
            fullWidth
            margin="normal"
          >
            {courses.map(c => (
              <MenuItem key={c._id || c.id} value={c._id || c.id}>
                {c.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Note (/20)"
            type="number"
            inputProps={{ min: 0, max: 20, step: 0.25 }}
            value={grade}
            onChange={e => setGrade(e.target.value)}
            required
            fullWidth
            margin="normal"
          />
          {error && <div style={{ color: "#ff5252", fontWeight: 500 }}>{error}</div>}
          <DialogActions>
            <Button onClick={onClose} sx={{ color: '#61dafb', fontWeight: 600 }}>Annuler</Button>
            <Button type="submit" disabled={loading || !studentId || !courseId || !grade} className="details-btn">
              {loading ? "Ajout..." : "Ajouter"}
            </Button>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default AddNoteModal;
