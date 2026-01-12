import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, TextField, Button, Typography, Container, Dialog, DialogTitle, DialogContent, DialogActions, Table, TableBody, TableCell, TableHead, TableRow, Select, MenuItem, Avatar } from '@mui/material';
import PhotoCamera from '@mui/icons-material/PhotoCamera';

const FormulaireEtudiant = () => {
  const [student, setStudent] = useState({
    id: '',
    firstname: '',
    lastname: '',
    // ✅ NOUVEAU: Champs d'adresse
    street: '',
    city: '',
    postalCode: '',
    country: ''
  });
  const [courses, setCourses] = useState([]);
  const [grades, setGrades] = useState([{courseId: '', grade: ''}]);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://localhost:8010/api/courses')
      .then(res => res.json())
      .then(data => setCourses(Array.isArray(data) ? data : []))
      .catch(err => console.error('Error fetching courses:', err));
  }, []);

  const addGradeRow = () => {
    setGrades([...grades, {courseId: '', grade: ''}]);
  };

  const removeGradeRow = (index) => {
    setGrades(grades.filter((_, i) => i !== index));
  };

  const updateGrade = (index, field, value) => {
    const newGrades = [...grades];
    newGrades[index][field] = value;
    setGrades(newGrades);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStudent(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handlePhotoChange = (e) => {
    console.log('🎯 handlePhotoChange appelé');
    const file = e.target.files[0];
    console.log('📁 Fichier sélectionné:', file);
    
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Veuillez sélectionner une image valide');
        console.log('❌ Type de fichier invalide:', file.type);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('La taille de l\'image ne doit pas dépasser 5MB');
        console.log('❌ Fichier trop grand:', file.size);
        return;
      }
      
      console.log('✅ Fichier valide, mise à jour de l\'état');
      setPhotoFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        console.log('✅ Prévisualisation créée');
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleValider = async () => {
    console.log('🚀 handleValider appelé');
    console.log('📸 Photo dans l\'état:', photoFile);
    console.log('👤 Étudiant:', student);
    
    const formData = new FormData();
    formData.append('id', student.id);
    formData.append('firstname', student.firstname);
    formData.append('lastname', student.lastname);
    
    // ✅ NOUVEAU: Ajouter les champs d'adresse
    formData.append('street', student.street);
    formData.append('city', student.city);
    formData.append('postalCode', student.postalCode);
    formData.append('country', student.country);
    
    formData.append('grades', JSON.stringify(grades.filter(g => g.courseId && g.grade !== '')));
    
    if (photoFile) {
      formData.append('photo', photoFile);
      console.log('✅ Photo ajoutée au FormData:', photoFile.name);
    } else {
      console.log('❌ Aucune photo à envoyer');
    }

    console.log('📤 Envoi de la requête...');
    try {
      const response = await fetch('http://localhost:8010/api/students', {
        method: 'POST',
        body: formData,
      });
      
      console.log('📥 Statut de la réponse:', response.status);
      const result = await response.json();
      console.log('📥 Réponse du serveur:', result);
      
      if (response.ok) {
        console.log('✅ Étudiant créé avec succès!');
        setOpenDialog(true);
      } else {
        console.log('❌ Erreur serveur:', result.error);
        alert('Erreur: ' + result.error);
      }
    } catch (error) {
      console.error('❌ Erreur lors de la requête:', error);
      alert('Erreur lors de l\'ajout de l\'étudiant.');
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setStudent({
      id: '',
      firstname: '',
      lastname: '',
      street: '',
      city: '',
      postalCode: '',
      country: ''
    });
    setGrades([{courseId: '', grade: ''}]);
    setPhotoFile(null);
    setPhotoPreview(null);
    navigate('/etudiants');
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          padding: 3,
          borderRadius: 2,
          boxShadow: 3,
          marginTop: 4,
          backgroundColor: 'white'
        }}
      >
        <Typography variant="h4" component="h1" gutterBottom>
          Ajouter un Étudiant
        </Typography>

        {/* SECTION PHOTO */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, mb: 2, border: '2px dashed #61dafb', padding: 2, borderRadius: 2 }}>
          <Typography variant="body2" color="primary">
            📸 Photo de l'étudiant
          </Typography>
          <Avatar
            src={photoPreview}
            sx={{ 
              width: 120, 
              height: 120,
              border: '3px solid #61dafb'
            }}
          >
            {!photoPreview && '?'}
          </Avatar>
          <Button
            variant="contained"
            component="label"
            startIcon={<PhotoCamera />}
            sx={{
              backgroundColor: '#61dafb',
              color: '#000',
              '&:hover': { backgroundColor: '#4aa8cc' }
            }}
          >
            {photoFile ? 'Changer la photo' : 'Ajouter une photo'}
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={handlePhotoChange}
            />
          </Button>
          {photoFile ? (
            <Typography variant="caption" color="success.main" sx={{ fontWeight: 'bold' }}>
              ✅ {photoFile.name}
            </Typography>
          ) : (
            <Typography variant="caption" color="text.secondary">
              Aucune photo sélectionnée
            </Typography>
          )}
        </Box>

        {/* INFORMATIONS PERSONNELLES */}
        <Typography variant="h6" sx={{ mt: 2, color: '#61dafb' }}>
          Informations personnelles
        </Typography>
        
        <TextField
          label="ID"
          variant="outlined"
          name="id"
          value={student.id}
          onChange={handleChange}
          required
          type="number"
        />
        <TextField
          label="Prénom"
          variant="outlined"
          name="firstname"
          value={student.firstname}
          onChange={handleChange}
          required
        />
        <TextField
          label="Nom"
          variant="outlined"
          name="lastname"
          value={student.lastname}
          onChange={handleChange}
          required
        />

        {/* ✅ NOUVELLE SECTION: ADRESSE */}
        <Typography variant="h6" sx={{ mt: 2, color: '#61dafb' }}>
          📍 Adresse
        </Typography>
        
        <TextField
          label="Rue"
          variant="outlined"
          name="street"
          value={student.street}
          onChange={handleChange}
          placeholder="123 Rue Example"
        />
        <TextField
          label="Ville"
          variant="outlined"
          name="city"
          value={student.city}
          onChange={handleChange}
          placeholder="Casablanca"
        />
        <TextField
          label="Code Postal"
          variant="outlined"
          name="postalCode"
          value={student.postalCode}
          onChange={handleChange}
          placeholder="20000"
        />
        <TextField
          label="Pays"
          variant="outlined"
          name="country"
          value={student.country}
          onChange={handleChange}
          placeholder="Maroc"
        />

        {/* NOTES */}
        <Box sx={{ mt: 2 }}>
          <Typography variant="h6">Assigner des notes aux matières</Typography>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Matière</TableCell>
                <TableCell>Note</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {grades.map((grade, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Select
                      value={grade.courseId}
                      onChange={(e) => updateGrade(index, 'courseId', e.target.value)}
                      fullWidth
                      displayEmpty
                    >
                      <MenuItem value="" disabled>Choisir une matière</MenuItem>
                      {courses.map(course => (
                        <MenuItem key={course._id} value={course._id}>{course.name}</MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell>
                    <TextField
                      value={grade.grade}
                      onChange={(e) => updateGrade(index, 'grade', e.target.value)}
                      type="number"
                      placeholder="Note"
                    />
                  </TableCell>
                  <TableCell>
                    <Button onClick={() => removeGradeRow(index)} color="error">Supprimer</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button onClick={addGradeRow} variant="outlined" sx={{ mt: 1 }}>
            Ajouter une matière
          </Button>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          <Button variant="outlined" color="secondary" onClick={handleValider}>
            Valider
          </Button>
        </Box>
      </Box>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>Confirmation</DialogTitle>
        <DialogContent>
          <Typography>Étudiant ajouté avec succès!</Typography>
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

export default FormulaireEtudiant;