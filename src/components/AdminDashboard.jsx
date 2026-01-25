import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Divider,
  Avatar
} from '@mui/material';
import {
  School as SchoolIcon,
  MenuBook as MenuBookIcon,
  Person as PersonIcon,
  CardMembership as CardMembershipIcon,
  Psychology as PsychologyIcon,
  TrendingUp as TrendingUpIcon,
  Visibility as VisibilityIcon,
  Menu as MenuIcon,
  Home as HomeIcon,
  Assessment as AssessmentIcon,
  Info as InfoIcon,
  Logout as LogoutIcon,
  Dashboard as DashboardIcon,
  Grade as GradeIcon
} from '@mui/icons-material';
import { authFetch } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import './AdminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    students: { count: 0, recent: [] },
    courses: { count: 0, recent: [] },
    ues: { count: 0, recent: [] },
    diplomas: { count: 0, recent: [] },
    professors: { count: 0, recent: [] },
    statistics: {
      averageGrade: 0,
      validatedUEs: 0,
      diplomaProgress: 0
    }
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = "Tableau de Bord Admin - Student Management";
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        studentsRes,
        coursesRes,
        uesRes,
        diplomasRes,
        professorsRes,
        gradesRes,
        statsRes
      ] = await Promise.all([
        authFetch('/students'),
        authFetch('/courses'),
        authFetch('/ues'),
        authFetch('/diplomas'),
        authFetch('/professors'),
        authFetch('/grades'),
        authFetch('/statistics/average-grades').catch(() => ({ ok: false }))
      ]);

      const students = studentsRes.ok ? await studentsRes.json() : [];
      const courses = coursesRes.ok ? await coursesRes.json() : [];
      const ues = uesRes.ok ? await uesRes.json() : [];
      const diplomas = diplomasRes.ok ? await diplomasRes.json() : [];
      const professors = professorsRes.ok ? await professorsRes.json() : [];
      const grades = gradesRes.ok ? await gradesRes.json() : [];
      const avgGrade = statsRes.ok ? await statsRes.json() : { average: 0 };

      const validatedUEs = Array.isArray(students) ? students.reduce((acc, student) => {
        if (student.ues) {
          return acc + student.ues.filter(ue => ue.validated).length;
        }
        return acc;
      }, 0) : 0;

      const totalDiplomaRequirements = Array.isArray(diplomas) ? diplomas.reduce((acc, d) => acc + (d.requiredUEs?.length || 0), 0) : 0;
      const diplomaProgress = totalDiplomaRequirements > 0
        ? (validatedUEs / totalDiplomaRequirements * 100).toFixed(1)
        : 0;

      setDashboardData({
        students: {
          count: students.length,
          recent: students.slice(0, 5)
        },
        courses: {
          count: courses.length,
          recent: courses.slice(0, 5)
        },
        ues: {
          count: ues.length,
          recent: ues.slice(0, 5)
        },
        diplomas: {
          count: diplomas.length,
          recent: diplomas.slice(0, 5)
        },
        professors: {
          count: professors.length,
          recent: professors.slice(0, 5)
        },
        statistics: {
          averageGrade: avgGrade.average || 0,
          validatedUEs,
          diplomaProgress
        }
      });
    } catch (err) {
      console.error('Erreur lors du chargement du dashboard:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = (path) => {
    navigate(path);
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

  const StatCard = ({ title, count, icon: Icon, color, details, trend }) => (
    <Card sx={{
      height: '100%',
      bgcolor: 'background.paper',
      color: 'text.primary',
      borderRadius: 3,
      boxShadow: 3,
      border: `2px solid ${color}40`,
      transition: 'all 0.3s ease',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: `0 8px 24px ${color}40`,
        border: `2px solid ${color}60`
      }
    }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 3
        }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 'bold',
              color: color,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              fontSize: '0.95rem'
            }}
          >
            {title}
          </Typography>
          <Box sx={{
            bgcolor: `${color}20`,
            borderRadius: 2,
            p: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Icon sx={{ fontSize: 32, color }} />
          </Box>
        </Box>

        <Typography variant="h3" sx={{ color: 'text.primary', fontWeight: 'bold', mb: 2 }}>
          {count}
        </Typography>

        {details && (
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
            {details}
          </Typography>
        )}

        {trend && (
          <Box display="flex" alignItems="center" sx={{
            mt: 2,
            pt: 2,
            borderTop: '1px solid',
            borderColor: 'divider'
          }}>
            <TrendingUpIcon sx={{ fontSize: 18, color: '#4caf50', mr: 0.5 }} />
            <Typography variant="body2" sx={{ color: '#4caf50', fontWeight: 600 }}>
              {trend}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box className="admin-dashboard" sx={{ p: 3, minHeight: '100vh' }}>

      {/* En-tête avec dégradé */}
      <Box
        className="dashboard-header"
        sx={{
          bgcolor: 'background.paper',
          borderRadius: 3,
          padding: '20px 24px',
          marginBottom: '24px',
          marginLeft: '80px',
          boxShadow: 2,
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: 'bold',
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}
        >
          🎯 Dashboard Administrateur
        </Typography>
      </Box>

      {/* Cartes de statistiques principales en 5 colonnes égales */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard
            title="Étudiants"
            count={dashboardData.students.count}
            icon={SchoolIcon}
            color="#1976d2"
            details={`Moyenne: ${dashboardData.statistics.averageGrade.toFixed(2)}/20`}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard
            title="Cours"
            count={dashboardData.courses.count}
            icon={MenuBookIcon}
            color="#2e7d32"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard
            title="UEs"
            count={dashboardData.ues.count}
            icon={PsychologyIcon}
            color="#ed6c02"
            details={`${dashboardData.statistics.validatedUEs} validées`}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard
            title="Diplômes"
            count={dashboardData.diplomas.count}
            icon={CardMembershipIcon}
            color="#9c27b0"
            details={`Prog: ${dashboardData.statistics.diplomaProgress}%`}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <StatCard
            title="Professeurs"
            count={dashboardData.professors.count}
            icon={PersonIcon}
            color="#d32f2f"
          />
        </Grid>
      </Grid>

      {/* Tous les tableaux en pleine largeur empilés */}
      <Grid container spacing={4}>
        {/* Étudiants */}
        <Grid item xs={12}>
          <Card sx={{
            bgcolor: 'background.paper',
            color: 'text.primary',
            borderRadius: 3,
            boxShadow: 3,
            border: '1px solid',
            borderColor: 'divider'
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1976d2', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SchoolIcon /> Étudiants récents
                </Typography>
                <Button
                  size="small"
                  onClick={() => navigate('/students')}
                  sx={{
                    textTransform: 'none',
                    color: '#1976d2',
                    borderColor: '#1976d2',
                    '&:hover': { bgcolor: '#1976d220' }
                  }}
                  variant="outlined"
                >
                  Voir tout
                </Button>
              </Box>
              <TableContainer sx={{ bgcolor: 'background.default', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell sx={{ color: 'text.secondary', fontWeight: 'bold' }}>Nom</TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontWeight: 'bold' }}>Email</TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontWeight: 'bold' }}>Statut</TableCell>
                      <TableCell align="center" sx={{ color: 'text.secondary', fontWeight: 'bold' }}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardData.students.recent.length > 0 ? (
                      dashboardData.students.recent.map((student) => (
                        <TableRow key={student._id} hover sx={{
                          '&:hover': { bgcolor: 'action.hover' },
                          borderBottom: '1px solid',
                          borderColor: 'divider'
                        }}>
                          <TableCell sx={{ color: 'text.primary' }}>{student.firstname} {student.lastname}</TableCell>
                          <TableCell sx={{ color: 'text.secondary' }}>{student.email}</TableCell>
                          <TableCell>
                            <Chip
                              label={student.isActive ? 'Actif' : 'Inactif'}
                              size="small"
                              sx={{
                                bgcolor: student.isActive ? '#4caf5020' : '#99999920',
                                color: student.isActive ? '#4caf50' : '#999',
                                border: `1px solid ${student.isActive ? '#4caf50' : '#999'}`
                              }}
                            />
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              size="small"
                              onClick={() => navigate(`/students/${student._id}`)}
                              sx={{ color: '#1976d2' }}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ color: '#999' }}>Aucun étudiant</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Professeurs */}
        <Grid item xs={12}>
          <Card sx={{
            bgcolor: 'background.paper',
            color: 'text.primary',
            borderRadius: 3,
            boxShadow: 3,
            border: '1px solid',
            borderColor: 'divider'
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#d32f2f', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <PersonIcon /> Professeurs récents
                </Typography>
                <Button
                  size="small"
                  onClick={() => navigate('/professeurs')}
                  sx={{
                    textTransform: 'none',
                    color: '#d32f2f',
                    borderColor: '#d32f2f',
                    '&:hover': { bgcolor: '#d32f2f20' }
                  }}
                  variant="outlined"
                >
                  Voir tout
                </Button>
              </Box>
              <TableContainer sx={{ bgcolor: 'background.default', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell sx={{ color: 'text.secondary', fontWeight: 'bold' }}>Nom</TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontWeight: 'bold' }}>Spécialité</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardData.professors.recent.length > 0 ? (
                      dashboardData.professors.recent.map((prof) => (
                        <TableRow key={prof._id} hover sx={{
                          '&:hover': { bgcolor: 'action.hover' },
                          borderBottom: '1px solid',
                          borderColor: 'divider'
                        }}>
                          <TableCell sx={{ color: 'text.primary' }}>{prof.firstname} {prof.lastname}</TableCell>
                          <TableCell sx={{ color: 'text.secondary' }}>{prof.specialty || 'N/A'}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={2} align="center" sx={{ color: '#999' }}>Aucun professeur</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Cours */}
        <Grid item xs={12}>
          <Card sx={{
            bgcolor: 'background.paper',
            color: 'text.primary',
            borderRadius: 3,
            boxShadow: 3,
            border: '1px solid',
            borderColor: 'divider'
          }}>
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#2e7d32', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <MenuBookIcon /> Cours récents
                </Typography>
                <Button
                  size="small"
                  onClick={() => navigate('/matieres')}
                  sx={{
                    textTransform: 'none',
                    color: '#2e7d32',
                    borderColor: '#2e7d32',
                    '&:hover': { bgcolor: '#2e7d3220' }
                  }}
                  variant="outlined"
                >
                  Voir tout
                </Button>
              </Box>
              <TableContainer sx={{ bgcolor: 'background.default', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell sx={{ color: '#aaa', fontWeight: 'bold' }}>Nom du cours</TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontWeight: 'bold' }}>Professeur</TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontWeight: 'bold' }}>Code</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardData.courses.recent.length > 0 ? (
                      dashboardData.courses.recent.map((course) => (
                        <TableRow key={course._id} hover sx={{
                          '&:hover': { bgcolor: 'action.hover' },
                          borderBottom: '1px solid',
                          borderColor: 'divider'
                        }}>
                          <TableCell sx={{ color: 'text.primary' }}>{course.name}</TableCell>
                          <TableCell sx={{ color: '#aaa' }}>
                            {course.professor?.firstname} {course.professor?.lastname || 'N/A'}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={course.code || 'N/A'}
                              size="small"
                              sx={{
                                bgcolor: '#1976d220',
                                color: '#1976d2',
                                border: '1px solid #1976d2'
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} align="center" sx={{ color: '#999' }}>Aucun cours</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default AdminDashboard;