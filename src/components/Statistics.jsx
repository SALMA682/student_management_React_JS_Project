import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Paper,
  Pagination,
  CircularProgress,
  Typography,
  Grid,
  Card,
  CardContent
} from '@mui/material';
import { authFetch } from '../utils/api';
import FileDownloadIcon from '@mui/icons-material/FileDownload';

function Statistics() {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [stats, setStats] = useState({
    averageGrades: 0,
    studentCount: 0,
    averagesPerCourse: [],
    studentRankings: []
  });

  const [page, setPage] = useState(1);
  const rowsPerPage = 5;

  useEffect(() => {
    document.title = "Statistiques - Student Management";
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const [avgRes, countRes, coursesRes, studentsRes] = await Promise.all([
        authFetch('/statistics/average-grades'),
        authFetch('/statistics/student-count'),
        authFetch('/statistics/averages-per-course'),
        authFetch('/statistics/student-rankings')
      ]);

      if (!avgRes.ok || !countRes.ok || !coursesRes.ok || !studentsRes.ok) {
        throw new Error('Erreur lors du chargement des statistiques');
      }

      const avg = await avgRes.json();
      const count = await countRes.json();
      const courses = await coursesRes.json();
      const students = await studentsRes.json();

      setStats({
        averageGrades: avg.average || 0,
        studentCount: count.count || 0,
        averagesPerCourse: Array.isArray(courses) ? courses : [],
        studentRankings: Array.isArray(students) ? students : []
      });
    } catch (err) {
      console.error('Erreur:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    let csvContent = '';
    let filename = '';

    if (activeTab === 'general') {
      csvContent = 'Statistique,Valeur\n';
      csvContent += `Moyenne générale,${stats.averageGrades.toFixed(2)}\n`;
      csvContent += `Nombre d'étudiants,${stats.studentCount}\n`;
      filename = 'statistiques_generales.csv';
    } else if (activeTab === 'courses') {
      csvContent = 'Cours,Moyenne\n';
      stats.averagesPerCourse.forEach(c => {
        csvContent += `"${c.courseName}",${c.average.toFixed(2)}\n`;
      });
      filename = 'statistiques_cours.csv';
    } else if (activeTab === 'students') {
      csvContent = 'Rang,Étudiant,Moyenne\n';
      stats.studentRankings.forEach((s, i) => {
        csvContent += `${i + 1},"${s.studentName}",${s.average.toFixed(2)}\n`;
      });
      filename = 'statistiques_etudiants.csv';
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  const startIndex = (page - 1) * rowsPerPage;
  const paginatedStudents = stats.studentRankings.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>

      {/* TABS VERTICAUX */}
      <Box
        sx={{
          width: 280,
          bgcolor: 'background.paper',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          borderRight: '1px solid',
          borderColor: 'divider',
          boxShadow: 2
        }}
      >
        <Typography variant="h6" sx={{ color: 'primary.main', mb: 2, px: 2, fontWeight: 'bold' }}>
          Statistiques
        </Typography>
        {[
          { key: 'general', label: 'Vue générale' },
          { key: 'courses', label: 'Moyennes par cours' },
          { key: 'students', label: 'Classement étudiants' }
        ].map(tab => (
          <Button
            key={tab.key}
            onClick={() => {
              setActiveTab(tab.key);
              setPage(1);
            }}
            variant={activeTab === tab.key ? "contained" : "text"}
            fullWidth
            sx={{
              justifyContent: 'flex-start',
              px: 3,
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: activeTab === tab.key ? 'bold' : 500,
              bgcolor: activeTab === tab.key ? 'primary.main' : 'transparent',
              color: activeTab === tab.key ? 'primary.contrastText' : 'text.primary',
              '&:hover': {
                bgcolor: activeTab === tab.key ? 'primary.dark' : 'action.hover'
              }
            }}
          >
            {tab.label}
          </Button>
        ))}
      </Box>

      {/* CONTENU PRINCIPAL */}
      <Box sx={{ flex: 1, p: 4, width: '100%' }}>

        {/* En-tête avec bouton d'export */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
            {activeTab === 'general' && '📊 Statistiques Générales'}
            {activeTab === 'courses' && '📚 Moyennes par Matière'}
            {activeTab === 'students' && '🏆 Classement des Étudiants'}
          </Typography>
          <Button
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={exportToCSV}
            disabled={loading}
            sx={{
              borderRadius: 2,
              textTransform: 'none'
            }}
          >
            Exporter en CSV
          </Button>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <Typography variant="h6" color="error" gutterBottom>
              Erreur de chargement
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>{error}</Typography>
            <Button variant="contained" onClick={fetchStats}>Réessayer</Button>
          </Box>
        ) : (
          <>
            {/* STATISTIQUES GÉNÉRALES */}
            {activeTab === 'general' && (
              <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                  <Card sx={{ bgcolor: 'background.paper', borderRadius: 3, boxShadow: 3, border: '1px solid', borderColor: 'divider' }}>
                    <CardContent sx={{ p: 4, textAlign: 'center' }}>
                      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                        Moyenne Générale
                      </Typography>
                      <Typography variant="h2" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                        {stats.averageGrades.toFixed(2)}/20
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card sx={{ bgcolor: 'background.paper', borderRadius: 3, boxShadow: 3, border: '1px solid', borderColor: 'divider' }}>
                    <CardContent sx={{ p: 4, textAlign: 'center' }}>
                      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                        Nombre d'Étudiants
                      </Typography>
                      <Typography variant="h2" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                        {stats.studentCount}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}

            {/* TABLEAUX (COURS ET ÉTUDIANTS) */}
            {(activeTab === 'courses' || activeTab === 'students') && (
              <TableContainer component={Paper} sx={{ bgcolor: 'background.paper', borderRadius: 3, boxShadow: 3, border: '1px solid', borderColor: 'divider' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      {activeTab === 'students' && (
                        <TableCell align="center" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>Rang</TableCell>
                      )}
                      <TableCell align="center" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>
                        {activeTab === 'courses' ? 'Nom du Cours' : 'Nom de l\'Étudiant'}
                      </TableCell>
                      <TableCell align="center" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>Moyenne</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {activeTab === 'courses' ? (
                      stats.averagesPerCourse.length === 0 ? (
                        <TableRow><TableCell colSpan={2} align="center" sx={{ p: 4 }}>Aucune donnée</TableCell></TableRow>
                      ) : stats.averagesPerCourse.map((c, i) => (
                        <TableRow key={i} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                          <TableCell align="center">{c.courseName}</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 'bold', color: 'primary.main' }}>{c.average.toFixed(2)}/20</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      paginatedStudents.length === 0 ? (
                        <TableRow><TableCell colSpan={3} align="center" sx={{ p: 4 }}>Aucune donnée</TableCell></TableRow>
                      ) : paginatedStudents.map((s, i) => (
                        <TableRow key={i} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                          <TableCell align="center">{startIndex + i + 1}</TableCell>
                          <TableCell align="center">{s.studentName}</TableCell>
                          <TableCell align="center" sx={{ fontWeight: 'bold', color: 'primary.main' }}>{s.average.toFixed(2)}/20</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {activeTab === 'students' && stats.studentRankings.length > rowsPerPage && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination
                  count={Math.ceil(stats.studentRankings.length / rowsPerPage)}
                  page={page}
                  onChange={(e, v) => setPage(v)}
                  color="primary"
                  size="large"
                />
              </Box>
            )}
          </>
        )}
      </Box>
    </Box>
  );
}

export default Statistics;