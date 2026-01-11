import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import StudentDiplomaStatus from './StudentDiplomaStatus';

function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Assuming backend endpoint to fetch student by ID (numeric or _id)
    // The current backend routes support GET /api/students but return all.
    // We might need to filter or update backend. 
    // HACK: Use getAll and find. Better would be GET /api/students/:id

    // Actually server.js has delete/put on /students/:id (using _id).
    // The link from EtudiantsTable passes the numeric ID or _id? 
    // EtudiantsTable uses `navigate(\`/etudiants/${student._id || student.id}\`)`.
    // So we are likely passing the _id (mongo ID).

    // We don't have a GET /api/students/:id in server.js! 
    // Checking server.js: 
    // app.route(prefix + "/students/:id").put... .delete...
    // No GET.

    // I will fetch all and filter for now as a fallback, or better:
    // I should probably add GET /students/:id to backend, but I'll stick to frontend only changes if possible 
    // to avoid restarting server context switch if not strictly necessary. 
    // But fetching all is inefficient.
    // Let's assume for this step I will fetch all.

    fetch('http://localhost:8010/api/students')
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
