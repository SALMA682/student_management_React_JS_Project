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
  CircularProgress
} from '@mui/material';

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
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const [avgRes, countRes, coursesRes, studentsRes] = await Promise.all([
        fetch('http://localhost:8010/api/statistics/average-grades'),
        fetch('http://localhost:8010/api/statistics/student-count'),
        fetch('http://localhost:8010/api/statistics/averages-per-course'),
        fetch('http://localhost:8010/api/statistics/student-rankings')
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
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#1e1e1e' }}>

      {/* TABS VERTICAUX */}
      <Box
        sx={{
          width: 260,
          backgroundColor: '#111',
          padding: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          borderRight: '1px solid #333'
        }}
      >
        {[
          { key: 'general', label: 'Statistiques générales' },
          { key: 'courses', label: 'Statistiques cours' },
          { key: 'students', label: 'Statistiques étudiants' }
        ].map(tab => (
          <Button
            key={tab.key}
            onClick={() => {
              setActiveTab(tab.key);
              setPage(1);
            }}
            fullWidth
            sx={{
              justifyContent: 'flex-start',
              color: '#61dafb',
              backgroundColor: activeTab === tab.key ? '#222' : 'transparent',
              borderLeft: activeTab === tab.key ? '4px solid #61dafb' : '4px solid transparent',
              fontWeight: 'bold',
              textTransform: 'none',
              padding: '12px 16px',
              '&:hover': { backgroundColor: '#1f1f1f' }
            }}
          >
            {tab.label}
          </Button>
        ))}
      </Box>

      {/* CONTENU */}
      <Box sx={{ flex: 1, padding: 4, maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        
        {/* Bouton Export CSV */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 3 }}>
          <Button
            variant="contained"
            onClick={exportToCSV}
            disabled={loading}
            sx={{
              backgroundColor: '#61dafb',
              color: '#000',
              fontWeight: 'bold',
              padding: '10px 24px',
              '&:hover': { backgroundColor: '#4aa8cc' },
            }}
          >
            📊 Exporter en CSV
          </Button>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', padding: 10 }}>
            <CircularProgress sx={{ color: '#61dafb' }} />
          </Box>
        ) : error ? (
          <Box sx={{ textAlign: 'center', color: '#ff5252', padding: 4 }}>
            <h3>Erreur de chargement</h3>
            <p>{error}</p>
            <Button 
              onClick={fetchStats}
              sx={{ color: '#61dafb', marginTop: 2 }}
            >
              Réessayer
            </Button>
          </Box>
        ) : (
          <>
            {/* STATISTIQUES GÉNÉRALES */}
            {activeTab === 'general' && (
              <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <Paper sx={{ 
                  backgroundColor: '#2d2d2d', 
                  padding: 4,
                  flex: 1,
                  minWidth: 250,
                  boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                }}>
                  <h3 style={{ color: '#61dafb', marginBottom: 16 }}>Moyenne générale</h3>
                  <p style={{ color: '#fff', fontSize: '2.5rem', fontWeight: 'bold', margin: 0 }}>
                    {stats.averageGrades.toFixed(2)}
                  </p>
                </Paper>

                <Paper sx={{ 
                  backgroundColor: '#2d2d2d', 
                  padding: 4,
                  flex: 1,
                  minWidth: 250,
                  boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                }}>
                  <h3 style={{ color: '#61dafb', marginBottom: 16 }}>Nombre d'étudiants</h3>
                  <p style={{ color: '#fff', fontSize: '2.5rem', fontWeight: 'bold', margin: 0 }}>
                    {stats.studentCount}
                  </p>
                </Paper>
              </Box>
            )}

            {/* STATISTIQUES COURS */}
            {activeTab === 'courses' && (
              <TableContainer 
                component={Paper} 
                sx={{ 
                  backgroundColor: '#2d2d2d',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                }}
              >
                <Table>
                  <TableHead>
                    <TableRow sx={{ borderBottom: '2px solid #444' }}>
                      <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>
                        Cours
                      </TableCell>
                      <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>
                        Moyenne
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {stats.averagesPerCourse.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={2} align="center" sx={{ color: '#888', padding: '40px' }}>
                          Aucune donnée disponible
                        </TableCell>
                      </TableRow>
                    ) : (
                      stats.averagesPerCourse.map((c, i) => (
                        <TableRow 
                          key={i}
                          sx={{ 
                            borderBottom: '1px solid #444',
                            '&:hover': { backgroundColor: '#383838' }
                          }}
                        >
                          <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                            {c.courseName}
                          </TableCell>
                          <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                            {c.average.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* STATISTIQUES ÉTUDIANTS + PAGINATION */}
            {activeTab === 'students' && (
              <>
                <TableContainer 
                  component={Paper} 
                  sx={{ 
                    backgroundColor: '#2d2d2d',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                  }}
                >
                  <Table>
                    <TableHead>
                      <TableRow sx={{ borderBottom: '2px solid #444' }}>
                        <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>
                          Rang
                        </TableCell>
                        <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>
                          Étudiant
                        </TableCell>
                        <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>
                          Moyenne
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {stats.studentRankings.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={3} align="center" sx={{ color: '#888', padding: '40px' }}>
                            Aucune donnée disponible
                          </TableCell>
                        </TableRow>
                      ) : (
                        paginatedStudents.map((s, i) => (
                          <TableRow 
                            key={i}
                            sx={{ 
                              borderBottom: '1px solid #444',
                              '&:hover': { backgroundColor: '#383838' }
                            }}
                          >
                            <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                              {startIndex + i + 1}
                            </TableCell>
                            <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                              {s.studentName}
                            </TableCell>
                            <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                              {s.average.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>

                {stats.studentRankings.length > rowsPerPage && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                    <Pagination
                      count={Math.ceil(stats.studentRankings.length / rowsPerPage)}
                      page={page}
                      onChange={(e, v) => setPage(v)}
                      sx={{
                        '& .MuiPaginationItem-root': { color: '#61dafb' },
                        '& .Mui-selected': {
                          backgroundColor: '#61dafb !important',
                          color: '#000'
                        }
                      }}
                      size="large"
                    />
                  </Box>
                )}

                <p style={{ textAlign: 'center', color: '#888', marginTop: '20px', fontSize: '0.95rem' }}>
                  Affichage de {startIndex + 1} à {Math.min(startIndex + rowsPerPage, stats.studentRankings.length)} sur{' '}
                  {stats.studentRankings.length} résultat(s)
                </p>
              </>
            )}
          </>
        )}
      </Box>
    </Box>
  );
}

export default Statistics;