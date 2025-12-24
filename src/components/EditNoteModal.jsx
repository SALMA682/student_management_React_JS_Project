import React, { useState, useEffect } from "react";
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import './AddCourseForm.css';

const API_BASE_URL = "http://localhost:8010/api";

function EditNoteModal({ open, onClose, onEdited, students, courses, note }) {
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [grade, setGrade] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open && note) {
      setStudentId(note.student?._id || note.student?.id || "");
      setCourseId(note.course?._id || note.course?.id || "");
      setGrade(note.grade?.toString() || "");
      setError(null);
    }
  }, [open, note]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/grades/${note._id || note.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student: studentId,
          course: courseId,
          grade: parseFloat(grade),
          date: note.date || new Date()
        })
      });
      if (!res.ok) throw new Error("Erreur lors de la modification de la note");
      onEdited && onEdited();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle style={{ color: '#61dafb', fontWeight: 'bold' }}>Modifier la note</DialogTitle>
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
            disabled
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
            disabled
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
            <Button type="submit" disabled={loading || !grade} className="details-btn">
              {loading ? "Modification..." : "Modifier"}
            </Button>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default EditNoteModal;
