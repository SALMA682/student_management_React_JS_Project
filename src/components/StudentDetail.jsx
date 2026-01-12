import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import CircularProgress from '@mui/material/CircularProgress';

const API_BASE_URL = 'http://localhost:8010/api';

function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // --- Récupérer tous les étudiants ---
        const studentRes = await fetch(`${API_BASE_URL}/students`);
        const studentsData = await studentRes.json();

        console.log('Étudiants récupérés:', studentsData); // debug

        const foundStudent = studentsData.find(s => s._id.toString() === id.toString());

        if (!foundStudent) {
          setLoading(false);
          console.warn('Étudiant non trouvé pour id:', id);
          return;
        }

        // --- Normalisation de l'étudiant ---
        const normalizedStudent = {
          ...foundStudent,
          id: foundStudent.id || foundStudent._id,
          firstname: foundStudent.firstname || foundStudent.firstName || '',
          lastname: foundStudent.lastname || foundStudent.lastName || '',
          photo: foundStudent.photo || null,
          address: foundStudent.address || { street: '', city: '', postalCode: '', country: '' }
        };

        setStudent(normalizedStudent);

        // --- Récupérer les notes ---
        const gradesRes = await fetch(`${API_BASE_URL}/grades`);
        const gradesData = await gradesRes.json();
        const studentGrades = gradesData.filter(g => g.student && g.student._id.toString() === id.toString());

        setGrades(studentGrades);
        setLoading(false);
      } catch (error) {
        console.error('Erreur lors de la récupération du détail étudiant:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#e0e0e0' }}>
        <CircularProgress sx={{ color: '#61dafb' }} />
        <p>Chargement...</p>
      </div>
    );
  }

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

  // --- Calcul des statistiques ---
  const courses = [...new Set(grades.map(g => g.course?.name))].filter(Boolean);
  const avgGrade = grades.length > 0 
    ? (grades.reduce((sum, g) => sum + g.grade, 0) / grades.length).toFixed(2)
    : 'N/A';

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', color: '#e0e0e0' }}>
      <Button 
        variant="text"
        onClick={() => navigate('/etudiants')}
        sx={{ color: '#61dafb', marginBottom: '20px' }}
      >
        ← Retour aux étudiants
      </Button>

      {/* PHOTO ET INFORMATIONS */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '30px', 
        marginBottom: '30px',
        backgroundColor: '#2d2d2d',
        padding: '20px',
        borderRadius: '10px'
      }}>
        <Avatar
          src={student.photo ? `${API_BASE_URL}${student.photo}` : null}
          alt={`${student.firstname} ${student.lastname}`}
          sx={{ width: 150, height: 150, border: '4px solid #61dafb', fontSize: '3rem' }}
        >
          {!student.photo && `${student.firstname[0]}${student.lastname[0]}`}
        </Avatar>
        <div>
          <h1>{student.firstname} {student.lastname}</h1>
          <p><strong>ID:</strong> {student.id}</p>
          <p><strong>Nombre de cours:</strong> {courses.length}</p>
          <p><strong>Moyenne générale:</strong> {avgGrade}</p>

          {/* Adresse */}
          <div style={{ marginTop: '10px' }}>
            <p><strong>Adresse:</strong></p>
            <p>{student.address?.street || '-'}</p>
            <p>{student.address?.city || '-'}, {student.address?.postalCode || '-'}</p>
            <p>{student.address?.country || '-'}</p>
          </div>
        </div>
      </div>

      {/* Matières et notes */}
      <h3>Matières suivies:</h3>
      {grades.length === 0 ? (
        <p style={{ color: '#888' }}>Aucune note enregistrée</p>
      ) : (
        <ul>
          {courses.map((courseName, idx) => {
            const courseGrades = grades.filter(g => g.course?.name === courseName).map(g => g.grade);
            const avgCourse = courseGrades.length > 0
              ? (courseGrades.reduce((a, b) => a + b, 0) / courseGrades.length).toFixed(2)
              : 'N/A';
            return (
              <li key={idx} style={{ marginBottom: '10px' }}>
                <strong>{courseName}</strong> - Moyenne: {avgCourse} (Notes: {courseGrades.join(', ')})
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default StudentDetail;
