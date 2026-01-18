import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import StudentDiplomaStatus from './StudentDiplomaStatus';
import { authFetch } from '../utils/api';

function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Note: The backend doesn't have GET /api/students/:id
    // We fetch all students and filter client-side
    // TODO: Add GET /api/students/:id to backend for efficiency
    authFetch('/students')
      .then(res => res.json())
      .then(data => {
        // Try to find by _id first, then numeric id
        const found = data.find(s => s._id === id || s.id == id);
        setStudent(found);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', marginTop: 50 }}><CircularProgress sx={{ color: '#61dafb' }} /></div>;

  if (!student) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#e0e0e0' }}>
        <h2>Étudiant non trouvé</h2>
        <Button
          variant="contained"
          onClick={() => navigate('/etudiants')}
          sx={{ backgroundColor: '#61dafb', color: '#000' }}
        >
          Retour
        </Button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto', color: '#e0e0e0' }}>
      <Button
        variant="text"
        onClick={() => navigate('/etudiants')}
        sx={{ color: '#61dafb', marginBottom: '20px' }}
      >
        ← Retour aux étudiants
      </Button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>{student.firstname} {student.lastname}</h1>
          <p style={{ color: '#aaa', fontSize: '1.1rem' }}>ID Étudiant: {student.id}</p>
        </div>
      </div>

      <StudentDiplomaStatus studentId={student._id} />
    </div>
  );
}

export default StudentDetail;
