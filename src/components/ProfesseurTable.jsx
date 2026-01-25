import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, CircularProgress, Avatar, Chip, Button, IconButton, Box,
  Typography, Container
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { authFetch } from '../utils/api';

export default function ProfesseursTable() {
  const [professors, setProfessors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Gestion des Professeurs - Student Management";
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

  const getProfessorCourses = (profId) => {
    return courses.filter(course =>
      course.professor && course.professor._id === profId
    );
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" py={10}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
          👨‍🏫 Gestion des Professeurs
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/ajouter-professeur')}
          sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}
        >
          Ajouter un professeur
        </Button>
      </Box>

      <TableContainer component={Paper} sx={{ bgcolor: 'background.paper', borderRadius: 3, border: '1px solid', borderColor: 'divider', boxShadow: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: 'action.hover' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Photo</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Nom & Prénom</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Spécialité</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Matières</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {professors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  Aucun professeur trouvé
                </TableCell>
              </TableRow>
            ) : (
              professors.map((professor) => (
                <TableRow key={professor._id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                  <TableCell>
                    <Avatar
                      src={professor.photo ? `http://localhost:8010${professor.photo}` : null}
                      sx={{ border: '2px solid', borderColor: 'primary.main' }}
                    >
                      {professor.firstname?.[0]}{professor.lastname?.[0]}
                    </Avatar>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 500 }}>
                    {professor.firstname} {professor.lastname}
                  </TableCell>
                  <TableCell color="text.secondary">{professor.email}</TableCell>
                  <TableCell>
                    <Chip label={professor.specialization || 'N/A'} variant="outlined" size="small" />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {getProfessorCourses(professor._id).map((course) => (
                        <Chip key={course._id} label={course.name} size="small" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }} />
                      ))}
                      {getProfessorCourses(professor._id).length === 0 && (
                        <Typography variant="caption" color="text.secondary">Aucune matière</Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      color="primary"
                      onClick={() => navigate('/ajouter-professeur', { state: { professor } })}
                      sx={{ mr: 1 }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleDelete(professor._id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
}
