import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CircularProgress, Box, Typography } from '@mui/material';

const RoleRedirect = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                navigate('/login');
                return;
            }

            switch (user.role) {
                case 'ADMIN':
                    navigate('/admin-dashboard');
                    break;
                case 'SCOLARITE':
                    navigate('/scolarite');
                    break;
                case 'TEACHER': // Or 'PROFESSOR' if that's what backend sends, checking Header.jsx used 'TEACHER'
                    navigate('/teacher-dashboard');
                    break;
                case 'STUDENT':
                    navigate('/student-dashboard');
                    break;
                default:
                    navigate('/login'); // Fallback
            }
        }
    }, [user, loading, navigate]);

    return (
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100vh">
            <CircularProgress />
            <Typography variant="h6" sx={{ mt: 2 }}>Redirection en cours...</Typography>
        </Box>
    );
};

export default RoleRedirect;
