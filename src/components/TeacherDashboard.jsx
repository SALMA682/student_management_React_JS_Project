import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Button,
    Divider,
    CircularProgress,
    Chip
} from '@mui/material';
import {
    MenuBook as MenuBookIcon,
    Grade as GradeIcon,
    Person as PersonIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { authFetch } from '../utils/api';

function TeacherDashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        coursesCount: 0,
        studentsCount: 0,
        gradesCount: 0
    });

    useEffect(() => {
        document.title = "Espace Enseignant - Student Management";
        fetchTeacherStats();
    }, []);

    const fetchTeacherStats = async () => {
        try {
            setLoading(true);

            // Fetch courses, students, and grades
            const [coursesRes, gradesRes] = await Promise.all([
                authFetch('/courses'),
                authFetch('/grades')
            ]);

            if (coursesRes.ok && gradesRes.ok) {
                const courses = await coursesRes.json();
                const grades = await gradesRes.json();

                // Filter courses taught by this teacher (if professor field matches)
                const teacherCourses = Array.isArray(courses)
                    ? courses.filter(c =>
                        c.professor?.email === user.email ||
                        c.referentProfessor?.email === user.email
                    )
                    : [];

                // Get unique students from grades for teacher's courses
                const courseIds = teacherCourses.map(c => c._id);
                const teacherGrades = Array.isArray(grades)
                    ? grades.filter(g => courseIds.includes(g.course?._id || g.course))
                    : [];

                const uniqueStudents = new Set(
                    teacherGrades.map(g => g.student?._id || g.student)
                );

                setStats({
                    coursesCount: teacherCourses.length,
                    studentsCount: uniqueStudents.size,
                    gradesCount: teacherGrades.length
                });
            }
        } catch (err) {
            console.error('Error fetching teacher stats:', err);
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

    return (
        <Box sx={{
            minHeight: '100vh',
            bgcolor: 'background.default',
            p: 3
        }}>
            {/* Header */}
            <Box sx={{
                bgcolor: 'background.paper',
                borderRadius: 3,
                p: 3,
                mb: 3,
                boxShadow: 2
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'action.hover', borderRadius: 2 }}>
                        <PersonIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                    </Box>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                            Espace Enseignant
                        </Typography>
                        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
                            Bienvenue, {user?.firstname} {user?.lastname}
                        </Typography>
                    </Box>
                </Box>
            </Box>

            <Box sx={{ maxWidth: 1000, margin: '0 auto' }}>
                <Grid container spacing={4}>
                    {/* Card Matieres */}
                    <Grid item xs={12} md={6}>
                        <Card sx={{
                            bgcolor: 'background.paper',
                            borderRadius: 4,
                            boxShadow: 3,
                            transition: 'transform 0.3s ease',
                            '&:hover': { transform: 'translateY(-8px)' },
                            height: '100%'
                        }}>
                            <CardContent sx={{ p: 4, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <Box sx={{
                                    bgcolor: 'background.default',
                                    borderRadius: '50%',
                                    p: 3,
                                    mb: 3,
                                    boxShadow: 2,
                                    border: '1px solid',
                                    borderColor: 'divider'
                                }}>
                                    <MenuBookIcon sx={{ fontSize: 60, color: 'success.main' }} />
                                </Box>

                                <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'success.main', mb: 2 }}>
                                    Mes Matières
                                </Typography>

                                <Chip
                                    label={`${stats.coursesCount} cours`}
                                    sx={{ mb: 2, bgcolor: '#2e7d3220', color: '#2e7d32', fontWeight: 'bold' }}
                                />

                                <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4 }}>
                                    Gérez vos matières, consultez les listes d'étudiants et accédez aux détails de vos cours.
                                </Typography>

                                <Button
                                    variant="contained"
                                    size="large"
                                    onClick={() => navigate('/matieres')}
                                    sx={{
                                        bgcolor: '#2e7d32',
                                        '&:hover': { bgcolor: '#1b5e20' },
                                        px: 4,
                                        borderRadius: 2
                                    }}
                                >
                                    Accéder aux Matières
                                </Button>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Card Notes */}
                    <Grid item xs={12} md={6}>
                        <Card sx={{
                            bgcolor: 'background.paper',
                            borderRadius: 4,
                            boxShadow: 3,
                            transition: 'transform 0.3s ease',
                            '&:hover': { transform: 'translateY(-8px)' },
                            height: '100%'
                        }}>
                            <CardContent sx={{ p: 4, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <Box sx={{
                                    bgcolor: 'background.default',
                                    borderRadius: '50%',
                                    p: 3,
                                    mb: 3,
                                    boxShadow: 2,
                                    border: '1px solid',
                                    borderColor: 'divider'
                                }}>
                                    <GradeIcon sx={{ fontSize: 60, color: 'warning.main' }} />
                                </Box>

                                <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'warning.main', mb: 2 }}>
                                    Gestion des Notes
                                </Typography>

                                <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                                    <Chip
                                        label={`${stats.studentsCount} étudiants`}
                                        sx={{ bgcolor: '#ed6c0220', color: '#ed6c02', fontWeight: 'bold' }}
                                    />
                                    <Chip
                                        label={`${stats.gradesCount} notes`}
                                        sx={{ bgcolor: '#ed6c0220', color: '#ed6c02', fontWeight: 'bold' }}
                                    />
                                </Box>

                                <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4 }}>
                                    Saisissez et modifiez les notes de vos étudiants pour les matières que vous enseignez.
                                </Typography>

                                <Button
                                    variant="contained"
                                    size="large"
                                    onClick={() => navigate('/notes')}
                                    sx={{
                                        bgcolor: '#ed6c02',
                                        '&:hover': { bgcolor: '#e65100' },
                                        px: 4,
                                        borderRadius: 2
                                    }}
                                >
                                    Accéder aux Notes
                                </Button>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Box>
        </Box>
    );
}

export default TeacherDashboard;
