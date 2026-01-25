import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import LoginPage from '../LoginPage';
import { AuthContext } from '../../context/AuthContext';
import { ColorModeProvider } from '../../context/ColorModeContext';

// Mock the navigate function
const mockedUsedNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockedUsedNavigate,
    };
});

// Mock Component wrapper
const renderWithProviders = (component) => {
    const mockLogin = vi.fn();
    const mockRegister = vi.fn();
    const mockVerifyOtp = vi.fn();

    return render(
        <BrowserRouter>
            <AuthContext.Provider value={{
                login: mockLogin,
                register: mockRegister,
                verifyOtp: mockVerifyOtp,
                loading: false,
                user: null
            }}>
                <ColorModeProvider>
                    {component}
                </ColorModeProvider>
            </AuthContext.Provider>
        </BrowserRouter>
    );
};

// Start tests
describe('LoginPage Component', () => {
    it('renders login form by default', () => {
        renderWithProviders(<LoginPage />);
        expect(screen.getByText(/Connexion/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Mot de passe/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Se connecter/i })).toBeInTheDocument();
    });

    it('switches to registration form', () => {
        renderWithProviders(<LoginPage />);
        const switchButton = screen.getByText(/Pas de compte/i);
        fireEvent.click(switchButton);
        expect(screen.getByText(/Inscription/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Prénom/i)).toBeInTheDocument();
    });
});
