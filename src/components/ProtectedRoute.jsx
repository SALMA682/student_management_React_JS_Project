import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) return <div>Chargement...</div>;

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (roles && !roles.includes(user.role)) {
        return <div style={{ color: 'white', padding: 20 }}>Accès non autorisé (Rôle requis : {roles.join(', ')})</div>;
    }

    return children;
};

export default ProtectedRoute;
