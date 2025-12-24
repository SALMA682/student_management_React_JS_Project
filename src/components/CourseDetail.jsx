import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import data from '../data/data.json';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Récupérer les infos du cours
  const courseRecords = data.filter(record => record.course === decodeURIComponent(id));
  
  if (courseRecords.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#e0e0e0' }}>
        <h2>Cours non trouvé</h2>
        <Button 
          variant="contained" 
          onClick={() => navigate('/matieres')}
          sx={{ backgroundColor: '#61dafb', color: '#000' }}
        >
          Retour
        </Button>
      </div>
    );
  }

  const courseName = courseRecords[0].course;
  const avgGrade = (courseRecords.reduce((sum, r) => sum + r.grade, 0) / courseRecords.length).toFixed(2);

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto', color: '#e0e0e0' }}>
      <Button 
        variant="text"
        onClick={() => navigate('/matieres')}
        sx={{ color: '#61dafb', marginBottom: '20px' }}
      >
        ← Retour aux matières
      </Button>

      <h1>{courseName}</h1>
      <p><strong>Nombre d'étudiants:</strong> {courseRecords.length}</p>
      <p><strong>Moyenne du cours:</strong> {avgGrade}</p>

      <h3>Notes des étudiants:</h3>
      <TableContainer component={Paper} sx={{ backgroundColor: '#2a2a2a' }}>
        <Table size="small">
          <TableHead>
            <TableRow style={{ backgroundColor: '#333' }}>
              <TableCell style={{ color: '#61dafb', fontWeight: 'bold' }}>Étudiant</TableCell>
              <TableCell style={{ color: '#61dafb', fontWeight: 'bold' }}>ID</TableCell>
              <TableCell style={{ color: '#61dafb', fontWeight: 'bold' }}>Note</TableCell>
              <TableCell style={{ color: '#61dafb', fontWeight: 'bold' }}>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {courseRecords.map((record, idx) => (
              <TableRow key={idx} style={{ borderBottom: '1px solid #444' }}>
                <TableCell style={{ color: '#e0e0e0' }}>
                  {record.student.firstname} {record.student.lastname}
                </TableCell>
                <TableCell style={{ color: '#e0e0e0' }}>{record.student.id}</TableCell>
                <TableCell style={{ color: '#e0e0e0' }}>{record.grade}</TableCell>
                <TableCell style={{ color: '#e0e0e0' }}>{record.date}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}

export default CourseDetail;
