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
        console.log('🔍 Recherche étudiant avec ID:', id);
        console.log('📊 Tous les étudiants:', data.map(s => ({ _id: s._id, id: s.id })));
        // Try to find by _id first, then numeric id, then string conversion
        const found = data.find(s => 
          s._id === id || 
          s.id == id || 
          s._id?.toString() === id || 
          s.id?.toString() === id
        );
        console.log('✅ Étudiant trouvé:', found);
        setStudent(found);
        setLoading(false);
      })
      .catch(err => {
        console.error('❌ Erreur:', err);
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

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '30px' }}>
        <div style={{ flex: 1 }}>
          <h1>{student.firstname} {student.lastname}</h1>
          <p style={{ color: '#aaa', fontSize: '1.1rem' }}>ID Étudiant: {student.id}</p>
          {student.promotion && <p style={{ color: '#aaa' }}>Promotion: {student.promotion}</p>}
          
          <div style={{ marginTop: '20px' }}>
            <h3 style={{ color: '#61dafb', marginBottom: '10px' }}>Adresse:</h3>
            {student.address && (student.address.street || student.address.city || student.address.zipCode || student.address.country) ? (
              <div style={{ color: '#ccc' }}>
                {student.address.street && <p>{student.address.street}</p>}
                {(student.address.zipCode || student.address.city) && (
                  <p>{student.address.zipCode} {student.address.city}</p>
                )}
                {student.address.country && <p>{student.address.country}</p>}
              </div>
            ) : (
              <p style={{ color: '#888', fontStyle: 'italic' }}>Aucune adresse renseignée</p>
            )}
          </div>
        </div>
        
        <div style={{ minWidth: '200px', textAlign: 'center' }}>
          {student.photo ? (
            <img 
              src={`http://localhost:8010${student.photo}`} 
              alt={`${student.firstname} ${student.lastname}`}
              style={{ width: '150px', height: '150px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #61dafb' }}
            />
          ) : (
            <div 
              style={{ 
                width: '150px', 
                height: '150px', 
                borderRadius: '50%', 
                backgroundColor: '#61dafb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '3rem',
                fontWeight: 'bold',
                color: '#000',
                border: '3px solid #61dafb'
              }}
            >
              {student.firstname?.[0]}{student.lastname?.[0]}
            </div>
          )}
          <p style={{ marginTop: '10px', color: '#888', fontSize: '0.9rem' }}>
            {student.photo ? 'Photo de profil' : 'Aucune photo'}
          </p>
        </div>
      </div>

      <StudentDiplomaStatus studentId={student._id} />
    </div>
  );
}

export default StudentDetail;
