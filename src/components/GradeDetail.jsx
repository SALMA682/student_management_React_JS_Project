import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import data from '../data/data.json';
import Button from '@mui/material/Button';

function GradeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Récupérer la note spécifique
  const gradeRecord = data.find(record => record.unique_id === parseInt(id));
  
  if (!gradeRecord) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#e0e0e0' }}>
        <h2>Note non trouvée</h2>
        <Button 
          variant="contained" 
          onClick={() => navigate('/notes')}
          sx={{ backgroundColor: '#61dafb', color: '#000' }}
        >
          Retour
        </Button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', color: '#e0e0e0' }}>
      <Button 
        variant="text"
        onClick={() => navigate('/notes')}
        sx={{ color: '#61dafb', marginBottom: '20px' }}
      >
        ← Retour aux notes
      </Button>

      <div style={{
        backgroundColor: '#2a2a2a',
        padding: '20px',
        borderRadius: '8px',
        border: '1px solid #444'
      }}>
        <h1>Détail de la note</h1>
        
        <div style={{ marginTop: '20px' }}>
          <p><strong>ID de la note:</strong> {gradeRecord.unique_id}</p>
          
          <h3>Étudiant:</h3>
          <p>
            <strong>Nom:</strong> {gradeRecord.student.firstname} {gradeRecord.student.lastname}
          </p>
          <p>
            <strong>ID Étudiant:</strong> {gradeRecord.student.id}
          </p>
          
          <h3>Cours:</h3>
          <p><strong>{gradeRecord.course}</strong></p>
          
          <h3>Évaluation:</h3>
          <p><strong>Note:</strong> <span style={{ color: '#61dafb', fontSize: '20px', fontWeight: 'bold' }}>{gradeRecord.grade}/100</span></p>
          <p><strong>Date:</strong> {gradeRecord.date}</p>
        </div>

        <Button 
          variant="contained"
          onClick={() => navigate(`/students/${gradeRecord.student.id}`)}
          sx={{ 
            backgroundColor: '#61dafb', 
            color: '#000',
            marginTop: '20px',
            marginRight: '10px'
          }}
        >
          Voir l'étudiant
        </Button>

        <Button 
          variant="contained"
          onClick={() => navigate(`/courses/${encodeURIComponent(gradeRecord.course)}`)}
          sx={{ 
            backgroundColor: '#61dafb', 
            color: '#000',
            marginTop: '20px'
          }}
        >
          Voir le cours
        </Button>
      </div>
    </div>
  );
}

export default GradeDetail;
