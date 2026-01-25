import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Divider
} from '@mui/material';
import {
  PeopleAlt as PeopleIcon,
  School as SchoolIcon,
  Class as ClassIcon,
  Grade as GradeIcon,
  TrendingUp as TrendingUpIcon,
  SupervisedUserCircle as ProfessorIcon
} from '@mui/icons-material';
import { authFetch } from '../utils/api';

function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    studentsCount: 0,
    professorsCount: 0,
    coursesCount: 0,
    averageGrade: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [studentsRes, professorsRes, coursesRes, avgRes] = await Promise.all([
        authFetch('/students'),
        authFetch('/professors'),
        authFetch('/courses'),
        authFetch('/statistics/average-grades')
      ]);

      const students = await studentsRes.json();
      const professors = await professorsRes.json();
      const courses = await coursesRes.json();
      const avgData = await avgRes.json();

      setStats({
        studentsCount: Array.isArray(students) ? students.length : 0,
        professorsCount: Array.isArray(professors) ? professors.length : 0,
        coursesCount: Array.isArray(courses) ? courses.length : 0,
        averageGrade: avgData.average || 0
      });

    } catch (error) {
      console.error('Error fetching admin dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  const cards = [
    {
      title: 'Étudiants Inscrits',
      value: stats.studentsCount,
      icon: <PeopleIcon sx={{ fontSize: 40, color: '#61dafb' }} />,
      color: '#61dafb',
      bgcolor: 'rgba(97, 218, 251, 0.1)'
    },
    {
      title: 'Professeurs',
      value: stats.professorsCount,
      icon: <ProfessorIcon sx={{ fontSize: 40, color: '#ff9800' }} />,
      color: '#ff9800',
      bgcolor: 'rgba(255, 152, 0, 0.1)'
    },
    {
      title: 'Matières',
      value: stats.coursesCount,
      icon: <ClassIcon sx={{ fontSize: 40, color: '#4caf50' }} />,
      color: '#4caf50',
      bgcolor: 'rgba(76, 175, 80, 0.1)'
    },
    {
      title: 'Moyenne Globale',
      value: Number(stats.averageGrade).toFixed(2) + '/20',
      icon: <TrendingUpIcon sx={{ fontSize: 40, color: '#e91e63' }} />,
      color: '#e91e63',
      bgcolor: 'rgba(233, 30, 99, 0.1)'
    }
  ];

  return (
    <Box sx={{ flexGrow: 1, p: 2 }}>
      <Typography variant="h4" gutterBottom sx={{ color: '#fff', fontWeight: 'bold', mb: 4 }}>
        Tableau de Bord Administratif
      </Typography>

      <Grid container spacing={3}>
        {cards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{
              backgroundColor: '#2d2d2d',
              borderLeft: `5px solid ${card.color}`,
              boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
              transition: 'transform 0.3s',
              '&:hover': { transform: 'translateY(-5px)' }
            }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3 }}>
                <Box sx={{
                  mr: 2,
                  p: 1.5,
                  borderRadius: '50%',
                  backgroundColor: card.bgcolor
                }}>
                  {card.icon}
                </Box>
                <Box>
                  <Typography color="#aaa" variant="subtitle2" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                    {card.title}
                  </Typography>
                  <Typography color="white" variant="h4" sx={{ fontWeight: 'bold' }}>
                    {card.value}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Section Graphiques ou Statistiques rapides supplémentaires */}
      <Box mt={4}>
        <Typography variant="h5" sx={{ color: '#61dafb', mb: 2 }}>
          Aperçu Rapide
        </Typography>
        <Grid container spacing={3}>
          {/* On pourrait ajouter un composant Recharts ici pour un graphique */}
          <Grid item xs={12}>
            <Card sx={{ backgroundColor: '#2d2d2d', p: 2 }}>
              <Typography color="#aaa">
                Bienvenue sur le panneau d'administration. Utilisez le menu latéral pour gérer les ressources de l'école.
              </Typography>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

export default AdminDashboard;