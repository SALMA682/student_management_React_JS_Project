import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Box, TextField, Button, Typography, Container, Dialog, DialogTitle,
    DialogContent, DialogActions, Avatar, Paper, Grid, Divider, IconButton
} from '@mui/material';
import { authFetch } from '../utils/api';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import SaveIcon from '@mui/icons-material/Save';

const FormulaireProfesseur = () => {
    const [professor, setProfessor] = useState({
        firstname: '',
        lastname: '',
        email: '',
        password: '',
        phone: '',
        specialization: ''
    });
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (location.state && location.state.professor) {
            const editProf = location.state.professor;
            setProfessor({
                firstname: editProf.firstname || '',
                lastname: editProf.lastname || '',
                email: editProf.email || '',
                password: '',
                phone: editProf.phone || '',
                specialization: editProf.specialization || ''
            });
            if (editProf.photo) {
                setPhotoPreview(`http://localhost:8010${editProf.photo}`);
            }
            setIsEditing(true);
        }
    }, [location.state]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfessor(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhotoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        Object.keys(professor).forEach(key => {
            if (key === 'password' && !professor[key] && isEditing) return;
            formData.append(key, professor[key]);
        });

        if (photoFile) {
            formData.append('photo', photoFile);
        }

        try {
            const method = isEditing ? 'PUT' : 'POST';
            const url = isEditing ? `/professors/${location.state.professor._id}` : '/professors';
            const response = await authFetch(url, {
                method,
                body: formData,
            });

            if (response.ok) {
                setOpenDialog(true);
            } else {
                const data = await response.json();
                alert('Erreur: ' + (data.message || data.error));
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Erreur lors de l\'enregistrement.');
        }
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        navigate('/professeurs');
    };

    return (
        <Container maxWidth="sm" sx={{ py: 4 }}>
            <Paper sx={{ p: 4, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', boxShadow: 3 }}>
                <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold', color: 'primary.main' }}>
                    {isEditing ? '📝 Modifier le Professeur' : '👨‍🏫 Ajouter un Professeur'}
                </Typography>

                <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {/* Photo Section */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, p: 3, bgcolor: 'background.default', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                        <Typography variant="h6" color="text.secondary">Photo de profil</Typography>
                        <Box sx={{ position: 'relative' }}>
                            <Avatar
                                src={photoPreview}
                                sx={{ width: 150, height: 150, border: '4px solid', borderColor: 'primary.main', boxShadow: 2 }}
                            >
                                {professor.firstname?.[0]}{professor.lastname?.[0]}
                            </Avatar>
                            <IconButton
                                component="label"
                                sx={{
                                    position: 'absolute', bottom: 0, right: 0,
                                    bgcolor: 'primary.main', color: 'white',
                                    '&:hover': { bgcolor: 'primary.dark' }
                                }}
                            >
                                <input type="file" hidden accept="image/*" onChange={handlePhotoChange} />
                                <PhotoCamera />
                            </IconButton>
                        </Box>
                    </Box>

                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <TextField label="Prénom" name="firstname" value={professor.firstname} onChange={handleChange} required fullWidth />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField label="Nom" name="lastname" value={professor.lastname} onChange={handleChange} required fullWidth />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField label="Email" name="email" value={professor.email} onChange={handleChange} required fullWidth type="email" />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                label="Mot de passe" name="password" value={professor.password} onChange={handleChange}
                                required={!isEditing} fullWidth type="password"
                                helperText={isEditing ? "Laisser vide si inchangé" : "Requis pour le compte"}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField label="Téléphone" name="phone" value={professor.phone} onChange={handleChange} fullWidth />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField label="Spécialité" name="specialization" value={professor.specialization} onChange={handleChange} fullWidth />
                        </Grid>
                    </Grid>

                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                        <Button variant="outlined" onClick={() => navigate('/professeurs')}>Annuler</Button>
                        <Button type="submit" variant="contained" startIcon={<SaveIcon />}>
                            {isEditing ? 'Enregistrer' : 'Créer le professeur'}
                        </Button>
                    </Box>
                </Box>
            </Paper>

            <Dialog open={openDialog} onClose={handleCloseDialog} PaperProps={{ sx: { bgcolor: 'background.paper', borderRadius: 3 } }}>
                <DialogTitle sx={{ color: 'primary.main', fontWeight: 'bold' }}>Confirmation</DialogTitle>
                <DialogContent>
                    <Typography sx={{ color: 'text.primary' }}>Le professeur a été {isEditing ? 'mis à jour' : 'créé'} avec succès.</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog} variant="contained">OK</Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default FormulaireProfesseur;
