import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Chip,
  Divider,
  CircularProgress
} from '@mui/material';
import {
  School as SchoolIcon,
  MenuBook as MenuBookIcon,
  Grade as GradeIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { authFetch } from '../utils/api';

function Scolarite() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    students: { total: 0, active: 0, inactive: 0 },
    courses: { total: 0, withProfessor: 0 },
    grades: { average: 0, passing: 0, failing: 0, total: 0 },
    ues: { total: 0 },
    professors: { total: 0 },
    diplomas: { total: 0, progress: 0 }
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [studentsRes, coursesRes, gradesRes, uesRes, diplomasRes, professorsRes] = await Promise.all([
        authFetch('/students'),
        authFetch('/courses'),
        authFetch('/grades'),
        authFetch('/ues'),
        authFetch('/diplomas'),
        authFetch('/professors')
      ]);

      const students = await studentsRes.json();
      const courses = await coursesRes.json();
      const grades = await gradesRes.json();
      const ues = await uesRes.json();
      const diplomas = await diplomasRes.json();
      const professors = await professorsRes.json();

      // Process Students
      const studentList = Array.isArray(students) ? students : [];
      const totalStudents = studentList.length;
      // Assuming 'active' logic, for now all are active or check some field if exists
      const activeStudents = totalStudents;
      const inactiveStudents = 0;

      // Process Courses
      const courseList = Array.isArray(courses) ? courses : [];
      const totalCourses = courseList.length;
      const coursesWithProf = courseList.filter(c => c.professor || c.referentProfessor).length;

      // Process Grades
      const gradeList = Array.isArray(grades) ? grades : [];
      const totalGrades = gradeList.length;
      const gradeValues = gradeList.map(g => g.grade);
      const averageGrade = totalGrades > 0
        ? gradeValues.reduce((a, b) => a + b, 0) / totalGrades
        : 0;
      const passingGrades = gradeList.filter(g => g.grade >= 10).length;
      const failingGrades = totalGrades - passingGrades;

      // Process UEs & Diplomas
      const totalUEs = Array.isArray(ues) ? ues.length : 0;
      const totalDiplomas = Array.isArray(diplomas) ? diplomas.length : 0;
      const totalProfessors = Array.isArray(professors) ? professors.length : 0;

      setStats({
        students: { total: totalStudents, active: activeStudents, inactive: inactiveStudents },
        courses: { total: totalCourses, withProfessor: coursesWithProf },
        grades: {
          average: averageGrade.toFixed(2),
          passing: passingGrades,
          failing: failingGrades,
          total: totalGrades
        },
        ues: { total: totalUEs },
        professors: { total: totalProfessors },
        diplomas: { total: totalDiplomas, progress: 0 } // Progress logic fits better with individual students
      });

    } catch (error) {
      console.error('Error fetching scolarite stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const successRate = stats.grades.total > 0
    ? ((stats.grades.passing / stats.grades.total) * 100).toFixed(1)
    : 0;

  const activeRate = stats.students.total > 0
    ? ((stats.students.active / stats.students.total) * 100).toFixed(1)
    : 0;

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress sx={{ color: 'white' }} />
      </Box>
    );
  }

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #00897b 0%, #00bcd4 100%)',
      p: 3
    }}>
      {/* Header */}
      <Box sx={{
        background: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 3,
        p: 3,
        mb: 3,
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#00897b' }}>
          📊 Scolarité - Statistiques
        </Typography>
      </Box>

      <Box sx={{ maxWidth: 1400, margin: '0 auto' }}>
        <Grid container spacing={3}>
          {/* Étudiants */}
          <Grid item xs={12} md={4}>
            <Card sx={{
              bgcolor: 'white',
              borderRadius: 4,
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
              border: '3px solid #1976d2',
              transition: 'transform 0.3s ease',
              '&:hover': { transform: 'translateY(-8px)' }
            }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    👨‍🎓 Étudiants
                  </Typography>
                  <Box sx={{
                    bgcolor: '#1976d220',
                    borderRadius: 3,
                    p: 1.5,
                    boxShadow: '0 4px 12px rgba(25,118,210,0.3)'
                  }}>
                    <SchoolIcon sx={{ fontSize: 40, color: '#1976d2' }} />
                  </Box>
                </Box>

                <Divider sx={{ mb: 3, borderColor: '#1976d240' }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#999', textTransform: 'uppercase', letterSpacing: 1 }}>Total Étudiants</Typography>
                    <Typography variant="h3" sx={{ color: '#1976d2', fontWeight: 'bold', my: 1 }}>
                      {stats.students.total}
                    </Typography>
                  </Box>

                  <Box sx={{ bgcolor: '#f5f5f5', borderRadius: 2, p: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: '#666', fontWeight: 600 }}>
                        Étudiants Actifs
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#1976d2', fontWeight: 'bold' }}>
                        {stats.students.active} / {stats.students.total}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Number(activeRate)}
                      sx={{
                        height: 10,
                        borderRadius: 2,
                        bgcolor: '#1976d220',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: '#1976d2',
                          borderRadius: 2
                        }
                      }}
                    />
                    <Typography variant="body2" sx={{ color: '#666', mt: 1, textAlign: 'right' }}>
                      <strong style={{ color: '#1976d2' }}>{activeRate}%</strong> d'activité
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#e3f2fd', borderRadius: 2, p: 2 }}>
                    <Typography variant="body2" sx={{ color: '#666', fontWeight: 600 }}>
                      Étudiants Inactifs
                    </Typography>
                    <Chip
                      label={stats.students.inactive}
                      sx={{
                        bgcolor: '#ff9800',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '1rem'
                      }}
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Cours */}
          <Grid item xs={12} md={4}>
            <Card sx={{
              bgcolor: 'white',
              borderRadius: 4,
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
              border: '3px solid #2e7d32',
              transition: 'transform 0.3s ease',
              '&:hover': { transform: 'translateY(-8px)' }
            }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#2e7d32' }}>
                    📚 Cours
                  </Typography>
                  <Box sx={{
                    bgcolor: '#2e7d3220',
                    borderRadius: 3,
                    p: 1.5,
                    boxShadow: '0 4px 12px rgba(46,125,50,0.3)'
                  }}>
                    <MenuBookIcon sx={{ fontSize: 40, color: '#2e7d32' }} />
                  </Box>
                </Box>

                <Divider sx={{ mb: 3, borderColor: '#2e7d3240' }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#999', textTransform: 'uppercase', letterSpacing: 1 }}>Total Cours</Typography>
                    <Typography variant="h3" sx={{ color: '#2e7d32', fontWeight: 'bold', my: 1 }}>
                      {stats.courses.total}
                    </Typography>
                  </Box>

                  <Box sx={{ bgcolor: '#f5f5f5', borderRadius: 2, p: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: '#666', fontWeight: 600 }}>
                        Avec Professeur
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#2e7d32', fontWeight: 'bold' }}>
                        {stats.courses.withProfessor} / {stats.courses.total}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={stats.courses.total > 0 ? (stats.courses.withProfessor / stats.courses.total * 100) : 0}
                      sx={{
                        height: 10,
                        borderRadius: 2,
                        bgcolor: '#2e7d3220',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: '#2e7d32',
                          borderRadius: 2
                        }
                      }}
                    />
                    <Typography variant="body2" sx={{ color: '#666', mt: 1, textAlign: 'right' }}>
                      <strong style={{ color: '#2e7d32' }}>{stats.courses.total > 0 ? ((stats.courses.withProfessor / stats.courses.total) * 100).toFixed(0) : 0}%</strong> assignés
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#e8f5e9', borderRadius: 2, p: 2 }}>
                    <Typography variant="body2" sx={{ color: '#666', fontWeight: 600 }}>
                      UEs Associées
                    </Typography>
                    <Chip
                      label={stats.ues.total}
                      sx={{
                        bgcolor: '#2e7d32',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '1rem'
                      }}
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Notes */}
          <Grid item xs={12} md={4}>
            <Card sx={{
              bgcolor: 'white',
              borderRadius: 4,
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
              border: '3px solid #ed6c02',
              transition: 'transform 0.3s ease',
              '&:hover': { transform: 'translateY(-8px)' }
            }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#ed6c02' }}>
                    📝 Notes
                  </Typography>
                  <Box sx={{
                    bgcolor: '#ed6c0220',
                    borderRadius: 3,
                    p: 1.5,
                    boxShadow: '0 4px 12px rgba(237,108,2,0.3)'
                  }}>
                    <GradeIcon sx={{ fontSize: 40, color: '#ed6c02' }} />
                  </Box>
                </Box>

                <Divider sx={{ mb: 3, borderColor: '#ed6c0240' }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: '#999', textTransform: 'uppercase', letterSpacing: 1 }}>Moyenne Générale</Typography>
                    <Typography variant="h3" sx={{ color: '#ed6c02', fontWeight: 'bold', my: 1 }}>
                      {stats.grades.average}/20
                    </Typography>
                  </Box>

                  <Box sx={{ bgcolor: '#f5f5f5', borderRadius: 2, p: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: '#666', fontWeight: 600 }}>
                        Taux de Réussite
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
                        {stats.grades.passing} / {stats.grades.total}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Number(successRate)}
                      sx={{
                        height: 10,
                        borderRadius: 2,
                        bgcolor: '#4caf5020',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: '#4caf50',
                          borderRadius: 2
                        }
                      }}
                    />
                    <Typography variant="body2" sx={{ color: '#666', mt: 1, textAlign: 'right' }}>
                      <strong style={{ color: '#4caf50' }}>{successRate}%</strong> de réussite
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#fff3e0', borderRadius: 2, p: 2 }}>
                    <Typography variant="body2" sx={{ color: '#666', fontWeight: 600 }}>
                      Notes &lt; 10
                    </Typography>
                    <Chip
                      label={stats.grades.failing}
                      sx={{
                        bgcolor: '#f44336',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '1rem'
                      }}
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Grille 2x2 pour statistiques détaillées */}
          <Grid item xs={12}>
            <Typography variant="h5" sx={{ color: 'white', fontWeight: 'bold', mb: 2, textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
              📝 Détails des Notes
            </Typography>
            <Grid container spacing={2}>
              {/* Moyenne */}
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #fff5e6 0%, #ffe0b2 100%)',
                  borderRadius: 3
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <GradeIcon sx={{ fontSize: 40, color: '#ed6c02', mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#ed6c02' }}>
                      {stats.grades.average}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      Moyenne Générale
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Notes >= 10 */}
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
                  borderRadius: 3
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <CheckCircleIcon sx={{ fontSize: 40, color: '#4caf50', mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#4caf50' }}>
                      {stats.grades.passing}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      Notes ≥ 10
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Notes < 10 */}
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)',
                  borderRadius: 3
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <CancelIcon sx={{ fontSize: 40, color: '#f44336', mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#f44336' }}>
                      {stats.grades.failing}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      Notes &lt; 10
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Total */}
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #e1f5fe 0%, #b3e5fc 100%)',
                  borderRadius: 3
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <GradeIcon sx={{ fontSize: 40, color: '#03a9f4', mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#03a9f4' }}>
                      {stats.grades.total}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      Total Notes
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Grid>

          {/* Diplômes */}
          <Grid item xs={12}>
            <Typography variant="h5" sx={{ color: 'white', fontWeight: 'bold', mb: 2, textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
              🎓 Diplômes
            </Typography>
            <Grid container spacing={2} justifyContent="center">
              <Grid item xs={12} sm={6} md={4}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)',
                  borderRadius: 3
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <PersonIcon sx={{ fontSize: 40, color: '#9c27b0', mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#9c27b0' }}>
                      {stats.diplomas.total}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      Diplômes disponibles
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
                  borderRadius: 3
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <CheckCircleIcon sx={{ fontSize: 40, color: '#4caf50', mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#4caf50' }}>
                      {stats.diplomas.progress || 0}%
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      Progression moyenne (indicatif)
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={stats.diplomas.progress || 0}
                      sx={{
                        mt: 1,
                        height: 8,
                        borderRadius: 1,
                        bgcolor: '#c8e6c9',
                        '& .MuiLinearProgress-bar': { bgcolor: '#4caf50' }
                      }}
                    />
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}

export default Scolarite;
