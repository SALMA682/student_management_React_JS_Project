import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import LoginPage from '../LoginPage';
import { AuthProvider } from '../../context/AuthContext';

// Mock the AuthContext values
const mockLogin = vi.fn();
const mockRegister = vi.fn();

// Mock Component wrapper
const renderWithAuth = (component) => {
    return render(
        <BrowserRouter>
            <AuthProvider value={{ login: mockLogin, register: mockRegister, loading: false }}>
                {component}
            </AuthProvider>
        </BrowserRouter>
    );
};

// Start tests
describe('LoginPage Component', () => {
    it('renders login form by default', () => {
        renderWithAuth(<LoginPage />);
        expect(screen.getByText('Connexion')).toBeInTheDocument();
        expect(screen.getByLabelText('Email')).toBeInTheDocument();
        expect(screen.getByLabelText('Mot de passe')).toBeInTheDocument();
        expect(screen.getByText('Se connecter')).toBeInTheDocument();
    });

    it('switches to registration form', () => {
        renderWithAuth(<LoginPage />);
        const switchButton = screen.getByText("Pas de compte ? S'inscrire");
        fireEvent.click(switchButton);
        expect(screen.getByText('Inscription')).toBeInTheDocument();
        expect(screen.getByLabelText('Prénom')).toBeInTheDocument();
    });
});
