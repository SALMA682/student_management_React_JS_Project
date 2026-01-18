import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Container, Box, Typography, TextField, Button, Paper, Alert, Divider, IconButton, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import FacebookIcon from '@mui/icons-material/Facebook';
import XIcon from '@mui/icons-material/X';
import './LoginPage.css';

const LoginPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [firstname, setFirstname] = useState('');
    const [lastname, setLastname] = useState('');
    const [role, setRole] = useState('STUDENT');

    // OTP State
    const [requireOtp, setRequireOtp] = useState(false);
    const [otpToken, setOtpToken] = useState('');
    const [userId, setUserId] = useState(null);

    const [error, setError] = useState('');
    const { login, register, verifyOtp } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || '/';

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('Form submitted', { isLogin, email, password, firstname, lastname, role });
        setError('');
        try {
            if (requireOtp) {
                console.log('Verifying OTP...');
                await verifyOtp(userId, otpToken);
                navigate(from, { replace: true });
                return;
            }

            if (isLogin) {
                console.log('Attempting login...');
                const res = await login(email, password);
                if (res.requireOtp) {
                    setRequireOtp(true);
                    setUserId(res.userId);
                } else {
                    navigate(from, { replace: true });
                }
            } else {
                console.log('Attempting registration with:', { email, firstname, lastname, role });
                const result = await register({ email, password, firstname, lastname, role });
                console.log('Registration result:', result);
                alert("Compte créé ! Vous pouvez vous connecter.");
                setIsLogin(true);
            }
        } catch (err) {
            console.error('Error during submit:', err);
            setError(err.message);
        }
    };

    return (
        <Container maxWidth="xs" sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            position: 'relative',
            zIndex: 1000
        }}>
            <Paper elevation={10} sx={{
                p: 4,
                width: '100%',
                bgcolor: '#2d2d2d',
                color: '#fff',
                borderRadius: 4,
                border: '1px solid #444',
                position: 'relative',
                zIndex: 1001
            }}>
                <Typography variant="h4" align="center" gutterBottom sx={{ color: '#61dafb', fontWeight: 'bold' }}>
                    {requireOtp ? 'Validation 2FA' : (isLogin ? 'Connexion' : 'Inscription')}
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>

                    {requireOtp ? (
                        <TextField
                            label="Code OTP"
                            value={otpToken}
                            onChange={(e) => setOtpToken(e.target.value)}
                            required
                            fullWidth
                            sx={{ input: { color: '#fff' }, label: { color: '#888' } }}
                        />
                    ) : (
                        <>
                            {!isLogin && (
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <TextField
                                        label="Prénom"
                                        value={firstname}
                                        onChange={(e) => setFirstname(e.target.value)}
                                        required
                                        fullWidth
                                        sx={{ input: { color: '#fff' }, label: { color: '#888' } }}
                                    />
                                    <TextField
                                        label="Nom"
                                        value={lastname}
                                        onChange={(e) => setLastname(e.target.value)}
                                        required
                                        fullWidth
                                        sx={{ input: { color: '#fff' }, label: { color: '#888' } }}
                                    />
                                </Box>
                            )}
                            <TextField
                                label="Email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                fullWidth
                                sx={{ input: { color: '#fff' }, label: { color: '#888' } }}
                            />
                            <TextField
                                label="Mot de passe"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                fullWidth
                                sx={{ input: { color: '#fff' }, label: { color: '#888' } }}
                            />
                            {!isLogin && (
                                <FormControl fullWidth sx={{ '& .MuiOutlinedInput-root': { color: '#fff' }, '& label': { color: '#888' }, '& fieldset': { borderColor: '#444' } }}>
                                    <InputLabel>Rôle</InputLabel>
                                    <Select
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                        label="Rôle"
                                        required
                                    >
                                        <MenuItem value="STUDENT">Étudiant</MenuItem>
                                        <MenuItem value="TEACHER">Enseignant</MenuItem>
                                        <MenuItem value="SCOLARITE">Scolarité</MenuItem>
                                        <MenuItem value="ADMIN">Administrateur</MenuItem>
                                    </Select>
                                </FormControl>
                            )}
                        </>
                    )}

                    <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        sx={{
                            mt: 1,
                            bgcolor: '#61dafb',
                            color: '#000',
                            fontWeight: 'bold',
                            '&:hover': { bgcolor: '#4aa8cc' }
                        }}
                    >
                        {requireOtp ? 'Valider' : (isLogin ? 'Se connecter' : "S'inscrire")}
                    </Button>
                </Box>

                {!requireOtp && (
                    <>
                        <Divider sx={{ my: 3, borderColor: '#555' }}>OU</Divider>

                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
                            <IconButton sx={{ color: '#db4437' }} onClick={() => alert("SSO Google (Simulation)")}><GoogleIcon /></IconButton>
                            <IconButton sx={{ color: '#4267B2' }} onClick={() => alert("SSO Facebook (Simulation)")}><FacebookIcon /></IconButton>
                            <IconButton sx={{ color: '#fff' }} onClick={() => alert("SSO X (Simulation)")}><XIcon /></IconButton>
                        </Box>

                        <Typography align="center" sx={{ mt: 3, color: '#aaa', cursor: 'pointer' }} onClick={() => setIsLogin(!isLogin)}>
                            {isLogin ? "Pas de compte ? S'inscrire" : "Déjà un compte ? Se connecter"}
                        </Typography>
                    </>
                )}
            </Paper>
        </Container>
    );
};

export default LoginPage;
