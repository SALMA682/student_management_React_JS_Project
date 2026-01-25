import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    TextField,
    Button,
    Typography,
    Container,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Avatar
} from '@mui/material';
import { authFetch } from '../utils/api';
import PhotoCamera from '@mui/icons-material/PhotoCamera';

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
                password: '', // Password is not fetched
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
            if (!file.type.startsWith('image/')) {
                alert('Veuillez sélectionner une image valide');
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                alert("La taille de l'image ne doit pas dépasser 5MB");
                return;
            }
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
        formData.append('firstname', professor.firstname);
        formData.append('lastname', professor.lastname);
        formData.append('email', professor.email);

        // Only append password if it's provided (required for new, optional for edit)
        if (professor.password) {
            formData.append('password', professor.password);
        }

        formData.append('phone', professor.phone);
        formData.append('specialization', professor.specialization);

        if (photoFile) {
            formData.append('photo', photoFile);
        }

        try {
            const method = isEditing ? 'PUT' : 'POST';
            const url = isEditing ? `/professors/${location.state.professor._id}` : '/professors';

            const response = await authFetch(url, {
                method: method,
                body: formData,
            });

            if (response.ok) {
                setOpenDialog(true);
            } else {
                const data = await response.json();
                alert('Erreur: ' + (data.message || data.error || 'Une erreur est survenue'));
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Erreur lors de l\'enregistrement du professeur.');
        }
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        navigate('/professeurs');
    };

    return (
        <Container maxWidth="sm">
            <Box
                component="form"
                onSubmit={handleSubmit}
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    padding: 3,
                    borderRadius: 2,
                    boxShadow: 3,
                    marginTop: 4,
                    backgroundColor: '#2d2d2d',
                    color: 'white'
                }}
            >
                <Typography variant="h4" component="h1" gutterBottom sx={{ color: '#61dafb' }}>
                    {isEditing ? 'Modifier un Professeur' : 'Ajouter un Professeur'}
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 2, borderRadius: 2, backgroundColor: '#383838' }}>
                    <Typography variant="h6" sx={{ color: 'white' }}>Photo du professeur</Typography>
                    {photoPreview && (
                        <Avatar
                            src={photoPreview}
                            alt="Aperçu de la photo"
                            sx={{ width: 120, height: 120, border: '3px solid #61dafb' }}
                        />
                    )}
                    <Button
                        variant="contained"
                        component="label"
                        startIcon={<PhotoCamera />}
                        sx={{ backgroundColor: '#61dafb', color: '#000', '&:hover': { backgroundColor: '#4aa8cc' } }}
                    >
                        Choisir une photo
                        <input
                            type="file"
                            hidden
                            accept="image/*"
                            onChange={handlePhotoChange}
                        />
                    </Button>
                </Box>

                <TextField
                    label="Prénom"
                    variant="outlined"
                    name="firstname"
                    value={professor.firstname}
                    onChange={handleChange}
                    required
                    InputLabelProps={{ style: { color: '#aaa' } }}
                    InputProps={{ style: { color: 'white' } }}
                    sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#555' }, '&:hover fieldset': { borderColor: '#777' } } }}
                />
                <TextField
                    label="Nom"
                    variant="outlined"
                    name="lastname"
                    value={professor.lastname}
                    onChange={handleChange}
                    required
                    InputLabelProps={{ style: { color: '#aaa' } }}
                    InputProps={{ style: { color: 'white' } }}
                    sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#555' }, '&:hover fieldset': { borderColor: '#777' } } }}
                />
                <TextField
                    label="Email"
                    variant="outlined"
                    name="email"
                    value={professor.email}
                    onChange={handleChange}
                    required
                    type="email"
                    InputLabelProps={{ style: { color: '#aaa' } }}
                    InputProps={{ style: { color: 'white' } }}
                    sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#555' }, '&:hover fieldset': { borderColor: '#777' } } }}
                />
                <TextField
                    label="Mot de passe"
                    variant="outlined"
                    name="password"
                    value={professor.password}
                    onChange={handleChange}
                    required={!isEditing}
                    type="password"
                    helperText={isEditing ? "Laisser vide si inchangé" : "Requis pour la connexion"}
                    InputLabelProps={{ style: { color: '#aaa' } }}
                    InputProps={{ style: { color: 'white' } }}
                    FormHelperTextProps={{ style: { color: '#aaa' } }}
                    sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#555' }, '&:hover fieldset': { borderColor: '#777' } } }}
                />
                <TextField
                    label="Téléphone"
                    variant="outlined"
                    name="phone"
                    value={professor.phone}
                    onChange={handleChange}
                    InputLabelProps={{ style: { color: '#aaa' } }}
                    InputProps={{ style: { color: 'white' } }}
                    sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#555' }, '&:hover fieldset': { borderColor: '#777' } } }}
                />
                <TextField
                    label="Spécialité"
                    variant="outlined"
                    name="specialization"
                    value={professor.specialization}
                    onChange={handleChange}
                    InputLabelProps={{ style: { color: '#aaa' } }}
                    InputProps={{ style: { color: 'white' } }}
                    sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#555' }, '&:hover fieldset': { borderColor: '#777' } } }}
                />

                <Box sx={{ display: 'flex', gap: 2, mt: 2, justifyContent: 'flex-end' }}>
                    <Button
                        variant="outlined"
                        onClick={() => navigate('/professeurs')}
                        sx={{ color: '#aaa', borderColor: '#aaa', '&:hover': { borderColor: '#fff', color: '#fff' } }}
                    >
                        Annuler
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        sx={{ backgroundColor: '#61dafb', color: '#000', fontWeight: 'bold', '&:hover': { backgroundColor: '#4aa8cc' } }}
                    >
                        {isEditing ? 'Modifier' : 'Ajouter'}
                    </Button>
                </Box>
            </Box>

            <Dialog open={openDialog} onClose={handleCloseDialog}>
                <DialogTitle>Confirmation</DialogTitle>
                <DialogContent>
                    <Typography>Professeur {isEditing ? 'modifié' : 'ajouté'} avec succès!</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog} color="primary">
                        OK
                    </Button>
                </DialogActions>
            </Dialog>
        </Container>
    );
};

export default FormulaireProfesseur;
