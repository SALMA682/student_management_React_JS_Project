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
  IconButton
} from '@mui/material';
import {
  School as SchoolIcon,
  MenuBook as MenuBookIcon,
  Person as PersonIcon,
  CardMembership as CardMembershipIcon,
  Psychology as PsychologyIcon,
  TrendingUp as TrendingUpIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import './AdminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();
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
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Récupérer les données de toutes les entités
      const [
        studentsRes,
        coursesRes,
        uesRes,
        diplomasRes,
        professorsRes,
        gradesRes,
        statsRes
      ] = await Promise.all([
        fetch('http://localhost:8010/api/students'),
        fetch('http://localhost:8010/api/courses'),
        fetch('http://localhost:8010/api/ues'),
        fetch('http://localhost:8010/api/diplomas'),
        fetch('http://localhost:8010/api/professors'),
        fetch('http://localhost:8010/api/grades'),
        fetch('http://localhost:8010/api/statistics/average-grades').catch(() => ({ ok: false }))
      ]);

      const students = studentsRes.ok ? await studentsRes.json() : [];
      const courses = coursesRes.ok ? await coursesRes.json() : [];
      const ues = uesRes.ok ? await uesRes.json() : [];
      const diplomas = diplomasRes.ok ? await diplomasRes.json() : [];
      const professors = professorsRes.ok ? await professorsRes.json() : [];
      const grades = gradesRes.ok ? await gradesRes.json() : [];
      const avgGrade = statsRes.ok ? await statsRes.json() : { average: 0 };

      // Calculer les statistiques
      const validatedUEs = students.reduce((acc, student) => {
        if (student.ues) {
          return acc + student.ues.filter(ue => ue.validated).length;
        }
        return acc;
      }, 0);

      const totalDiplomaRequirements = diplomas.reduce((acc, d) => acc + (d.requiredUEs?.length || 0), 0);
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
    <Card className="stat-card" sx={{ height: '100%', position: 'relative', overflow: 'visible' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box flex={1}>
            <Typography 
              gutterBottom 
              variant="subtitle1"
              sx={{ 
                textTransform: 'uppercase', 
                fontSize: '0.95rem', 
                fontWeight: 700,
                color: color,
                letterSpacing: '0.5px'
              }}
            >
              {title}
            </Typography>
            <Typography variant="h3" component="div" sx={{ color, fontWeight: 'bold', mb: 1 }}>
              {count}
            </Typography>
            {details && (
              <Typography variant="body2" sx={{ mt: 1, color: '#666', fontWeight: 500 }}>
                {details}
              </Typography>
            )}
            {trend && (
              <Box display="flex" alignItems="center" mt={1}>
                <TrendingUpIcon sx={{ fontSize: 16, color: '#4caf50', mr: 0.5 }} />
                <Typography variant="caption" sx={{ color: '#4caf50', fontWeight: 600 }}>
                  {trend}
                </Typography>
              </Box>
            )}
          </Box>
          <Box
            sx={{
              backgroundColor: `${color}20`,
              borderRadius: '16px',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 4px 12px ${color}30`
            }}
          >
            <Icon sx={{ fontSize: 40, color }} />
          </Box>
        </Box>
      </CardContent>
      <Box 
        sx={{ 
          position: 'absolute', 
          bottom: 0, 
          left: 0, 
          right: 0, 
          height: '4px', 
          background: `linear-gradient(90deg, ${color} 0%, ${color}80 100%)` 
        }} 
      />
    </Card>
  );

  return (
    <Box className="admin-dashboard" p={3}>
      {/* En-tête avec dégradé */}
      <Box 
        className="dashboard-header"
        sx={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '32px',
          boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
          color: 'white'
        }}
      >
        <Typography 
          variant="h3" 
          gutterBottom 
          sx={{ 
            fontWeight: 'bold',
            textShadow: '2px 2px 4px rgba(0,0,0,0.2)',
            mb: 1
          }}
        >
          🎯 Dashboard Administrateur
        </Typography>
        
        <Typography 
          variant="subtitle1" 
          sx={{ 
            opacity: 0.95,
            fontSize: '1.1rem'
          }}
        >
          Vue d'ensemble complète de toutes les entités du système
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
      <Grid container spacing={2}>
        {/* Étudiants */}
        <Grid item xs={12}>
          <Card sx={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <CardContent sx={{ py: 2 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                  👨‍🎓 Étudiants récents
                </Typography>
                <Button 
                  size="small" 
                  onClick={() => navigate('/etudiants')}
                  sx={{ textTransform: 'none' }}
                >
                  Voir tout
                </Button>
              </Box>
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '8px' }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                    <TableRow>
                      <TableCell><strong>Nom</strong></TableCell>
                      <TableCell><strong>Email</strong></TableCell>
                      <TableCell><strong>Statut</strong></TableCell>
                      <TableCell align="center"><strong>Action</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardData.students.recent.length > 0 ? (
                      dashboardData.students.recent.map((student) => (
                        <TableRow key={student._id} hover sx={{ cursor: 'pointer' }}>
                          <TableCell>{student.firstName} {student.lastName}</TableCell>
                          <TableCell>{student.email}</TableCell>
                          <TableCell>
                            <Chip
                              label={student.isActive ? 'Actif' : 'Inactif'}
                              color={student.isActive ? 'success' : 'default'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="center">
                            <IconButton 
                              size="small" 
                              color="primary"
                              onClick={() => navigate(`/etudiants/${student._id}`)}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center">Aucun étudiant</TableCell>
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
          <Card sx={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <CardContent sx={{ py: 2 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#2e7d32' }}>
                  📚 Cours récents
                </Typography>
                <Button 
                  size="small" 
                  onClick={() => navigate('/matieres')}
                  sx={{ textTransform: 'none' }}
                >
                  Voir tout
                </Button>
              </Box>
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '8px' }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                    <TableRow>
                      <TableCell><strong>Nom du cours</strong></TableCell>
                      <TableCell><strong>Professeur</strong></TableCell>
                      <TableCell><strong>Niveau</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardData.courses.recent.length > 0 ? (
                      dashboardData.courses.recent.map((course) => (
                        <TableRow key={course._id} hover>
                          <TableCell>{course.name}</TableCell>
                          <TableCell>
                            {course.professor?.firstName} {course.professor?.lastName}
                          </TableCell>
                          <TableCell>
                            <Chip label={course.level || 'N/A'} size="small" color="primary" variant="outlined" />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} align="center">Aucun cours</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* UEs */}
        <Grid item xs={12}>
          <Card sx={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <CardContent sx={{ py: 2 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#ed6c02' }}>
                  🧠 Unités d'Enseignement
                </Typography>
                <Button 
                  size="small" 
                  onClick={() => navigate('/ues')}
                  sx={{ textTransform: 'none' }}
                >
                  Voir tout
                </Button>
              </Box>
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '8px' }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                    <TableRow>
                      <TableCell><strong>Code</strong></TableCell>
                      <TableCell><strong>Nom</strong></TableCell>
                      <TableCell><strong>Crédits</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardData.ues.recent.length > 0 ? (
                      dashboardData.ues.recent.map((ue) => (
                        <TableRow key={ue._id} hover>
                          <TableCell><strong>{ue.code}</strong></TableCell>
                          <TableCell>{ue.name}</TableCell>
                          <TableCell>
                            <Chip label={`${ue.credits} ECTS`} size="small" color="warning" />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} align="center">Aucune UE</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Diplômes */}
        <Grid item xs={12}>
          <Card sx={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <CardContent sx={{ py: 2 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#9c27b0' }}>
                  🎓 Diplômes
                </Typography>
                <Button 
                  size="small" 
                  onClick={() => navigate('/diplomas')}
                  sx={{ textTransform: 'none' }}
                >
                  Voir tout
                </Button>
              </Box>
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '8px' }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                    <TableRow>
                      <TableCell><strong>Nom</strong></TableCell>
                      <TableCell><strong>Niveau</strong></TableCell>
                      <TableCell><strong>UEs requises</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardData.diplomas.recent.length > 0 ? (
                      dashboardData.diplomas.recent.map((diploma) => (
                        <TableRow key={diploma._id} hover>
                          <TableCell><strong>{diploma.name}</strong></TableCell>
                          <TableCell>
                            <Chip label={diploma.level} size="small" color="secondary" />
                          </TableCell>
                          <TableCell>{diploma.requiredUEs?.length || 0} UEs</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} align="center">Aucun diplôme</TableCell>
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
          <Card sx={{ boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <CardContent sx={{ py: 2 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#d32f2f' }}>
                  👨‍🏫 Professeurs
                </Typography>
                <Button 
                  size="small" 
                  onClick={() => navigate('/professeurs')}
                  sx={{ textTransform: 'none' }}
                >
                  Voir tout
                </Button>
              </Box>
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '8px' }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                    <TableRow>
                      <TableCell><strong>Nom</strong></TableCell>
                      <TableCell><strong>Email</strong></TableCell>
                      <TableCell><strong>Téléphone</strong></TableCell>
                      <TableCell><strong>Département</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dashboardData.professors.recent.length > 0 ? (
                      dashboardData.professors.recent.map((prof) => (
                        <TableRow key={prof._id} hover>
                          <TableCell><strong>{prof.firstName} {prof.lastName}</strong></TableCell>
                          <TableCell>{prof.email}</TableCell>
                          <TableCell>{prof.phone || 'N/A'}</TableCell>
                          <TableCell>
                            <Chip label={prof.department || 'N/A'} size="small" variant="outlined" />
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center">Aucun professeur</TableCell>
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