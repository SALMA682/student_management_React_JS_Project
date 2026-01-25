import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CircularProgress, Box, Typography } from '@mui/material';

const RoleRedirect = () => {
    const { user, loading } = useAuth();

    // Afficher un loader pendant le chargement
    if (loading) {
        return (
            <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100vh">
                <CircularProgress />
                <Typography variant="h6" sx={{ mt: 2 }}>Chargement...</Typography>
            </Box>
        );
    }

    // Si pas d'utilisateur, rediriger vers login
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Redirection basée sur le rôle
    switch (user.role) {
        case 'ADMIN':
            return <Navigate to="/admin-dashboard" replace />;
        case 'SCOLARITE':
            return <Navigate to="/scolarite" replace />;
        case 'TEACHER':
            return <Navigate to="/teacher-dashboard" replace />;
        case 'STUDENT':
            return <Navigate to="/student-dashboard" replace />;
        default:
            console.warn('Unknown role:', user.role);
            return <Navigate to="/student-dashboard" replace />;
    }
};

export default RoleRedirect;