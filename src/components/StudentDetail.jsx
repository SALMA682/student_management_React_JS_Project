import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import data from '../data/data.json';
import Button from '@mui/material/Button';

function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Récupérer les infos de l'étudiant
  const studentId = parseInt(id);
  const studentRecords = data.filter(record => record.student.id === studentId);
  
  if (studentRecords.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#e0e0e0' }}>
        <h2>Étudiant non trouvé</h2>
        <Button 
          variant="contained" 
          onClick={() => navigate('/students')}
          sx={{ backgroundColor: '#61dafb', color: '#000' }}
        >
          Retour
        </Button>
      </div>
    );
  }

  const student = studentRecords[0].student;
  const courses = [...new Set(studentRecords.map(r => r.course))];
  const avgGrade = (studentRecords.reduce((sum, r) => sum + r.grade, 0) / studentRecords.length).toFixed(2);

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', color: '#e0e0e0' }}>
      <Button 
        variant="text"
        onClick={() => navigate('/students')}
        sx={{ color: '#61dafb', marginBottom: '20px' }}
      >
        ← Retour aux étudiants
      </Button>

      <h1>{student.firstname} {student.lastname}</h1>
      <p><strong>ID:</strong> {student.id}</p>
      <p><strong>Nombre de cours:</strong> {courses.length}</p>
      <p><strong>Moyenne générale:</strong> {avgGrade}</p>

      <h3>Matières suivies:</h3>
      <ul>
        {courses.map((course, idx) => {
          const courseGrades = studentRecords.filter(r => r.course === course).map(r => r.grade);
          const avgCourse = (courseGrades.reduce((a, b) => a + b, 0) / courseGrades.length).toFixed(2);
          return (
            <li key={idx}>
              <strong>{course}</strong> - Moyenne: {avgCourse} (Notes: {courseGrades.join(', ')})
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default StudentDetail;
