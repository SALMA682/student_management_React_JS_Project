import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import ProtectedRoute from '../ProtectedRoute';
import { AuthContext } from '../../context/AuthContext';

const MockComponent = () => <div>Protected Content</div>;
const PublicComponent = () => <div>Login Page</div>;

const renderWithAuth = (user, loading = false) => {
    return render(
        <MemoryRouter initialEntries={['/protected']}>
            <AuthContext.Provider value={{ user, loading }}>
                <Routes>
                    <Route path="/login" element={<PublicComponent />} />
                    <Route
                        path="/protected"
                        element={
                            <ProtectedRoute>
                                <MockComponent />
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </AuthContext.Provider>
        </MemoryRouter>
    );
};

describe('ProtectedRoute Component', () => {
    it('shows loading message when loading is true', () => {
        renderWithAuth(null, true);
        expect(screen.getByText(/Chargement/i)).toBeInTheDocument();
    });

    it('redirects to login when user is not authenticated', () => {
        renderWithAuth(null, false);
        expect(screen.getByText('Login Page')).toBeInTheDocument();
        expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('renders children when user is authenticated', () => {
        renderWithAuth({ email: 'test@test.com', role: 'STUDENT' }, false);
        expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
});
