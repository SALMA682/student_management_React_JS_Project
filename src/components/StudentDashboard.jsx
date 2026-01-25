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
  Avatar,
  CircularProgress
} from '@mui/material';
import {
  School as SchoolIcon,
  Grade as GradeIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  EmojiEvents as TrophyIcon,
  MenuBook as MenuBookIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { authFetch } from '../utils/api';

function StudentDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [studentData, setStudentData] = useState({
    name: "",
    studentId: "",
    diploma: "",
    semester: "",
    photo: null,
    grades: {
      overall: 0,
      semester: 0,
      byUE: []
    },
    progression: {
      totalCredits: 120,
      earnedCredits: 0,
      requiredCredits: 120,
      uesValidated: 0,
      uesToValidate: 0,
      completionRate: 0
    },
    ueStatus: {
      validated: 0,
      inProgress: 0,
      failed: 0,
      total: 0
    },
    semesterStats: {
      coursesEnrolled: 0,
      assignmentsPending: 0,
      assignmentsCompleted: 0,
      attendance: 0
    }
  });

  useEffect(() => {
    document.title = "Mon Espace Étudiant - Student Management";
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch student info, grades, and UE validations
      const [studentRes, gradesRes, uesRes] = await Promise.all([
        authFetch(`/students?email=${user.email}`),
        authFetch('/grades'),
        authFetch('/ues')
      ]);

      if (!studentRes.ok || !gradesRes.ok || !uesRes.ok) {
        throw new Error('Failed to fetch student data');
      }

      const students = await studentRes.json();
      const allGrades = await gradesRes.json();
      const allUEs = await uesRes.json();

      // Find current student
      const currentStudent = Array.isArray(students)
        ? students.find(s => s.email === user.email)
        : students;

      if (!currentStudent) {
        throw new Error('Student not found');
      }

      // Filter grades for this student
      const studentGrades = Array.isArray(allGrades)
        ? allGrades.filter(g => g.student?._id === currentStudent._id || g.student === currentStudent._id)
        : [];

      // Calculate overall average
      const overallAvg = studentGrades.length > 0
        ? studentGrades.reduce((sum, g) => sum + (g.grade || 0), 0) / studentGrades.length
        : 0;

      // Group grades by UE
      const ueGrades = {};
      studentGrades.forEach(grade => {
        const courseId = grade.course?._id || grade.course;
        if (!ueGrades[courseId]) {
          ueGrades[courseId] = [];
        }
        ueGrades[courseId].push(grade.grade || 0);
      });

      // Calculate UE averages
      const byUE = allUEs.map(ue => {
        const ueCourses = ue.courses || [];
        const ueGradesList = ueCourses.flatMap(courseId =>
          studentGrades
            .filter(g => (g.course?._id || g.course) === courseId)
            .map(g => g.grade || 0)
        );

        const ueAvg = ueGradesList.length > 0
          ? ueGradesList.reduce((sum, g) => sum + g, 0) / ueGradesList.length
          : 0;

        return {
          name: ue.name,
          grade: Math.round(ueAvg * 100) / 100,
          credits: ue.creditPoints || 3,
          validated: ueAvg >= (ue.minAverageForValidation || 50) / 10
        };
      }).filter(ue => ue.grade > 0);

      const validatedUEs = byUE.filter(ue => ue.validated).length;
      const earnedCredits = byUE.filter(ue => ue.validated).reduce((sum, ue) => sum + ue.credits, 0);

      setStudentData({
        name: `${currentStudent.firstname || user.firstname} ${currentStudent.lastname || user.lastname}`,
        studentId: currentStudent.id || "N/A",
        diploma: currentStudent.diploma?.name || "N/A",
        semester: currentStudent.promotion || "N/A",
        photo: currentStudent.photo,
        grades: {
          overall: Math.round(overallAvg * 100) / 100,
          semester: Math.round(overallAvg * 100) / 100,
          byUE
        },
        progression: {
          totalCredits: 120,
          earnedCredits,
          requiredCredits: 120,
          uesValidated: validatedUEs,
          uesToValidate: allUEs.length,
          completionRate: Math.round((earnedCredits / 120) * 100)
        },
        ueStatus: {
          validated: validatedUEs,
          inProgress: byUE.length - validatedUEs,
          failed: 0,
          total: allUEs.length
        },
        semesterStats: {
          coursesEnrolled: byUE.length,
          assignmentsPending: 0,
          assignmentsCompleted: studentGrades.length,
          attendance: 92
        }
      });
    } catch (err) {
      console.error('Error fetching student data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={3}>
        <Typography color="error">Erreur: {error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: 'background.default',
      p: 3
    }}>
      {/* Header avec profil étudiant */}
      <Box sx={{
        bgcolor: 'background.paper',
        borderRadius: 3,
        p: 3,
        mb: 3,
        boxShadow: 2
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Avatar
            sx={{
              width: 80,
              height: 80,
              bgcolor: '#00897b',
              fontSize: '2rem',
              fontWeight: 'bold'
            }}
          >
            {studentData.name.split(' ').map(n => n[0]).join('')}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#00897b' }}>
              {studentData.name}
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {studentData.studentId} • {studentData.diploma} • {studentData.semester}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
              Moyenne Générale
            </Typography>
            <Typography variant="h3" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
              {studentData.grades.overall}/20
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 1400, margin: '0 auto' }}>
        <Grid container spacing={3}>

          {/* Carte Progression */}
          <Grid item xs={12} md={6}>
            <Card sx={{
              bgcolor: 'background.paper',
              borderRadius: 4,
              boxShadow: 3,
              border: '3px solid #9c27b0',
              height: '100%'
            }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#9c27b0' }}>
                    🎯 Progression du Diplôme
                  </Typography>
                  <Box sx={{
                    bgcolor: '#9c27b020',
                    borderRadius: 3,
                    p: 1.5,
                    boxShadow: '0 4px 12px rgba(156,39,176,0.3)'
                  }}>
                    <TrendingUpIcon sx={{ fontSize: 40, color: '#9c27b0' }} />
                  </Box>
                </Box>

                <Divider sx={{ mb: 3, borderColor: '#9c27b040' }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {/* Taux de complétion */}
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 600 }}>
                        Taux de Complétion
                      </Typography>
                      <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                        {studentData.progression.completionRate}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={studentData.progression.completionRate}
                      sx={{
                        height: 15,
                        borderRadius: 3,
                        bgcolor: '#9c27b020',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: '#9c27b0',
                          borderRadius: 3
                        }
                      }}
                    />
                  </Box>

                  {/* Crédits */}
                  <Box sx={{ bgcolor: 'background.default', borderRadius: 2, p: 2, border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600, mb: 2 }}>
                      Crédits ECTS
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        <Typography variant="h4" sx={{ color: '#9c27b0', fontWeight: 'bold' }}>
                          {studentData.progression.earnedCredits}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#666' }}>
                          Crédits obtenus
                        </Typography>
                      </Box>
                      <Typography variant="h6" sx={{ color: '#999' }}>
                        /
                      </Typography>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="h4" sx={{ color: '#666', fontWeight: 'bold' }}>
                          {studentData.progression.totalCredits}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#666' }}>
                          Crédits requis
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  {/* UE validées */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#f3e5f5', borderRadius: 2, p: 2 }}>
                    <Typography variant="body2" sx={{ color: '#666', fontWeight: 600 }}>
                      UE Validées
                    </Typography>
                    <Typography variant="h6" sx={{ color: '#9c27b0', fontWeight: 'bold' }}>
                      {studentData.progression.uesValidated} / {studentData.progression.uesToValidate}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Carte Statistiques du Semestre */}
          <Grid item xs={12} md={6}>
            <Card sx={{
              bgcolor: 'background.paper',
              borderRadius: 4,
              boxShadow: 3,
              border: '3px solid #00897b',
              height: '100%'
            }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#00897b' }}>
                    📊 Semestre en Cours
                  </Typography>
                  <Box sx={{
                    bgcolor: '#00897b20',
                    borderRadius: 3,
                    p: 1.5,
                    boxShadow: '0 4px 12px rgba(0,137,123,0.3)'
                  }}>
                    <SchoolIcon sx={{ fontSize: 40, color: '#00897b' }} />
                  </Box>
                </Box>

                <Divider sx={{ mb: 3, borderColor: '#00897b40' }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {/* Moyenne du semestre */}
                  <Box sx={{ bgcolor: 'background.default', borderRadius: 2, p: 2, border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
                      Moyenne du Semestre
                    </Typography>
                    <Typography variant="h3" sx={{ color: 'primary.main', fontWeight: 'bold', my: 1 }}>
                      {studentData.grades.semester}/20
                    </Typography>
                  </Box>

                  {/* Cours inscrits */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'action.hover', borderRadius: 2, p: 2 }}>
                    <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
                      📚 Cours Inscrits
                    </Typography>
                    <Chip
                      label={studentData.semesterStats.coursesEnrolled}
                      sx={{
                        bgcolor: '#00897b',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '1rem'
                      }}
                    />
                  </Box>

                  {/* Devoirs */}
                  <Box sx={{ bgcolor: '#f5f5f5', borderRadius: 2, p: 2 }}>
                    <Typography variant="body2" sx={{ color: '#666', fontWeight: 600, mb: 1 }}>
                      📝 Devoirs
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Box sx={{ flex: 1, bgcolor: '#c8e6c9', borderRadius: 1, p: 1.5, textAlign: 'center' }}>
                        <Typography variant="h5" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
                          {studentData.semesterStats.assignmentsCompleted}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#666' }}>
                          Terminés
                        </Typography>
                      </Box>
                      <Box sx={{ flex: 1, bgcolor: '#fff9c4', borderRadius: 1, p: 1.5, textAlign: 'center' }}>
                        <Typography variant="h5" sx={{ color: '#f57c00', fontWeight: 'bold' }}>
                          {studentData.semesterStats.assignmentsPending}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#666' }}>
                          En attente
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  {/* Assiduité */}
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: '#666', fontWeight: 600 }}>
                        👥 Assiduité
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#00897b', fontWeight: 'bold' }}>
                        {studentData.semesterStats.attendance}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={studentData.semesterStats.attendance}
                      sx={{
                        height: 10,
                        borderRadius: 2,
                        bgcolor: '#00897b20',
                        '& .MuiLinearProgress-bar': {
                          bgcolor: studentData.semesterStats.attendance >= 80 ? '#4caf50' : '#ff9800',
                          borderRadius: 2
                        }
                      }}
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Section Validation des UE */}
          <Grid item xs={12}>
            <Typography variant="h5" sx={{ color: 'white', fontWeight: 'bold', mb: 2, textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
              ✅ Validation des UE
            </Typography>
            <Grid container spacing={2}>
              {/* UE Validées */}
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
                  borderRadius: 3,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <CheckCircleIcon sx={{ fontSize: 50, color: '#4caf50', mb: 1 }} />
                    <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#4caf50' }}>
                      {studentData.ueStatus.validated}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666', mt: 1 }}>
                      UE Validées
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* UE En Cours */}
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #fff9c4 0%, #fff59d 100%)',
                  borderRadius: 3,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <TrendingUpIcon sx={{ fontSize: 50, color: '#f57c00', mb: 1 }} />
                    <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#f57c00' }}>
                      {studentData.ueStatus.inProgress}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666', mt: 1 }}>
                      UE En Cours
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* UE Échouées */}
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)',
                  borderRadius: 3,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <CancelIcon sx={{ fontSize: 50, color: '#f44336', mb: 1 }} />
                    <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#f44336' }}>
                      {studentData.ueStatus.failed}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666', mt: 1 }}>
                      UE Échouées
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Total UE */}
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #e1f5fe 0%, #b3e5fc 100%)',
                  borderRadius: 3,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <MenuBookIcon sx={{ fontSize: 50, color: '#03a9f4', mb: 1 }} />
                    <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#03a9f4' }}>
                      {studentData.ueStatus.total}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666', mt: 1 }}>
                      Total UE
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Grid>

          {/* Section Moyennes par UE */}
          <Grid item xs={12}>
            <Typography variant="h5" sx={{ color: 'white', fontWeight: 'bold', mb: 2, textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
              📈 Moyennes par UE
            </Typography>
            <Card sx={{
              bgcolor: 'background.paper',
              borderRadius: 4,
              boxShadow: 3
            }}>
              <CardContent sx={{ p: 3 }}>
                <Grid container spacing={3}>
                  {studentData.grades.byUE.map((ue, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                      <Box sx={{
                        bgcolor: 'background.default',
                        borderRadius: 2,
                        p: 2,
                        border: '2px solid',
                        borderColor: ue.validated ? 'success.main' : 'warning.main',
                        transition: 'transform 0.2s',
                        '&:hover': { transform: 'translateY(-4px)' }
                      }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
                            {ue.name}
                          </Typography>
                          {ue.validated && (
                            <CheckCircleIcon sx={{ fontSize: 20, color: '#4caf50' }} />
                          )}
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Typography variant="h4" sx={{
                            fontWeight: 'bold',
                            color: ue.grade >= 10 ? '#4caf50' : '#f44336'
                          }}>
                            {ue.grade}/20
                          </Typography>
                          <Chip
                            label={`${ue.credits} ECTS`}
                            size="small"
                            sx={{
                              bgcolor: '#00897b',
                              color: 'white',
                              fontWeight: 'bold'
                            }}
                          />
                        </Box>

                        <LinearProgress
                          variant="determinate"
                          value={(ue.grade / 20) * 100}
                          sx={{
                            height: 6,
                            borderRadius: 1,
                            bgcolor: '#e0e0e0',
                            '& .MuiLinearProgress-bar': {
                              bgcolor: ue.grade >= 10 ? '#4caf50' : '#f44336',
                              borderRadius: 1
                            }
                          }}
                        />
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Section Récompenses/Achievements */}
          <Grid item xs={12}>
            <Typography variant="h5" sx={{ color: 'white', fontWeight: 'bold', mb: 2, textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
              🏆 Réalisations
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%)',
                  borderRadius: 3,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  border: '2px solid #ffc107'
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <TrophyIcon sx={{ fontSize: 50, color: '#ffc107', mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#f57c00', mb: 1 }}>
                      Étudiant Assidu
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      Assiduité &gt; 90%
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
                  borderRadius: 3,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  border: '2px solid #4caf50'
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <GradeIcon sx={{ fontSize: 50, color: '#4caf50', mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#2e7d32', mb: 1 }}>
                      Excellence Académique
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      Moyenne &gt; 14/20
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Card sx={{
                  background: 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)',
                  borderRadius: 3,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  border: '2px solid #9c27b0'
                }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <CheckCircleIcon sx={{ fontSize: 50, color: '#9c27b0', mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#7b1fa2', mb: 1 }}>
                      Parcours Avancé
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      80% du diplôme complété
                    </Typography>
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

export default StudentDashboard;
