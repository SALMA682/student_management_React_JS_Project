import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import CircularProgress from '@mui/material/CircularProgress';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { Box } from '@mui/material';
import { authFetch } from '../utils/api';

const API_BASE_URL = 'http://localhost:8010/api';

export default function ProfesseursTable() {
  const [professors, setProfessors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      authFetch('/professors'),
      authFetch('/courses')
    ])
      .then(async ([profRes, coursesRes]) => {
        if (!profRes.ok || !coursesRes.ok) {
          throw new Error("Accès refusé");
        }
        return Promise.all([profRes.json(), coursesRes.json()]);
      })
      .then(([profData, coursesData]) => {
        setProfessors(Array.isArray(profData) ? profData : []);
        setCourses(Array.isArray(coursesData) ? coursesData : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Erreur API :", err);
        setProfessors([]);
        setCourses([]);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce professeur ?')) {
      try {
        const res = await authFetch(`/professors/${id}`, { method: 'DELETE' });
        if (res.ok) {
          setProfessors(professors.filter(p => p._id !== id));
        } else {
          alert('Erreur lors de la suppression');
        }
      } catch (err) {
        console.error(err);
        alert('Erreur lors de la suppression');
      }
    }
  };

  // Fonction pour obtenir les matières enseignées par un professeur
  const getProfessorCourses = (profId) => {
    return courses.filter(course =>
      course.professor && course.professor._id === profId
    );
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <CircularProgress sx={{ color: '#61dafb' }} />
      </div>
    );
  }

  return (
    <Box sx={{ maxWidth: '1400px', margin: '0 auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/ajouter-professeur')}
          sx={{
            backgroundColor: '#61dafb',
            color: '#000',
            fontWeight: 'bold',
            '&:hover': { backgroundColor: '#4aa8cc' }
          }}
        >
          Ajouter un professeur
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ backgroundColor: '#2d2d2d' }}>
        <Table>
          <TableHead>
            <TableRow sx={{ borderBottom: '2px solid #444' }}>
              <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>Photo</TableCell>
              <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>Prénom</TableCell>
              <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>Nom</TableCell>
              <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>Email</TableCell>
              <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>Spécialité</TableCell>
              <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>Matières enseignées</TableCell>
              <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {professors.map((prof) => {
              const professorCourses = getProfessorCourses(prof._id);
              return (
                <TableRow key={prof._id} sx={{ borderBottom: '1px solid #444', '&:hover': { backgroundColor: '#383838' } }}>
                  <TableCell align="center">
                    <Avatar
                      src={prof.photo ? `${API_BASE_URL}${prof.photo}` : ''}
                      alt={`${prof.firstname} ${prof.lastname}`}
                      sx={{ width: 50, height: 50, margin: '0 auto', border: '2px solid #61dafb' }}
                    >
                      {!prof.photo && `${prof.firstname[0]}${prof.lastname[0]}`}
                    </Avatar>
                  </TableCell>
                  <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>{prof.firstname}</TableCell>
                  <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>{prof.lastname}</TableCell>
                  <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>{prof.email}</TableCell>
                  <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>{prof.specialization}</TableCell>
                  <TableCell align="center">
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      {professorCourses.length > 0 ? (
                        professorCourses.map((course) => (
                          <Chip
                            key={course._id}
                            label={course.name}
                            sx={{
                              backgroundColor: '#61dafb',
                              color: '#000',
                              fontWeight: 'bold',
                              fontSize: '0.85rem'
                            }}
                          />
                        ))
                      ) : (
                        <span style={{ color: '#888', fontStyle: 'italic' }}>Aucune matière</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      onClick={() => navigate(`/professeurs/${prof._id}`, { state: { professor: prof } })}
                      sx={{ color: '#61dafb' }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(prof._id)}
                      sx={{ color: '#f44336' }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
