import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box, TextField, Button, Typography, Container, Dialog, DialogTitle,
  DialogContent, DialogActions, Table, TableBody, TableCell, TableHead,
  TableRow, Select, MenuItem, FormControl, InputLabel, Avatar, Paper,
  IconButton, Divider, Grid
} from '@mui/material';
import { authFetch } from '../utils/api';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';

const FormulaireEtudiant = () => {
  const [student, setStudent] = useState({
    id: '',
    firstname: '',
    lastname: '',
    email: '',
    password: '',
    promotion: '',
    diploma: '',
    street: '',
    city: '',
    zipCode: '',
    country: ''
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [courses, setCourses] = useState([]);
  const [diplomas, setDiplomas] = useState([]);
  const [grades, setGrades] = useState([{ courseId: '', grade: '' }]);
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [courseSearch, setCourseSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    authFetch('/courses')
      .then(res => res.json())
      .then(data => setCourses(Array.isArray(data) ? data : []))
      .catch(err => console.error('Error fetching courses:', err));

    authFetch('/diplomas')
      .then(res => res.json())
      .then(data => setDiplomas(Array.isArray(data) ? data : []))
      .catch(err => console.error('Error fetching diplomas:', err));
  }, []);

  useEffect(() => {
    if (location.state && location.state.student) {
      const editStudent = location.state.student;
      setStudent({
        id: editStudent.id || '',
        firstname: editStudent.firstname || '',
        lastname: editStudent.lastname || '',
        email: editStudent.email || '',
        password: '',
        promotion: editStudent.promotion || '',
        diploma: editStudent.diploma ? (typeof editStudent.diploma === 'object' ? editStudent.diploma._id : editStudent.diploma) : '',
        street: editStudent.address?.street || '',
        city: editStudent.address?.city || '',
        zipCode: editStudent.address?.zipCode || '',
        country: editStudent.address?.country || ''
      });
      if (editStudent.photo) {
        setPhotoPreview(`http://localhost:8010${editStudent.photo}`);
      }
      setIsEditing(true);

      authFetch(`/grades?student=${editStudent._id}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            const gradesData = data
              .filter(g => g.course)
              .map(g => ({
                courseId: g.course._id,
                grade: g.grade
              }));
            setGrades(gradesData.length > 0 ? gradesData : [{ courseId: '', grade: '' }]);
          }
        })
        .catch(err => console.error('Error fetching grades:', err));
    }
  }, [location.state]);

  const filteredCourses = courses.filter(course =>
    course.name.toLowerCase().includes(courseSearch.toLowerCase())
  );

  const addGradeRow = () => {
    setGrades([...grades, { courseId: '', grade: '' }]);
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

  const handleValider = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(student).forEach(key => {
      if (key === 'password' && !student[key] && isEditing) return;
      formData.append(key, student[key]);
    });

    formData.append('grades', JSON.stringify(grades.filter(g => g.courseId && g.grade !== '')));

    if (photoFile) {
      formData.append('photo', photoFile);
    }

    try {
      const method = isEditing ? 'PUT' : 'POST';
      const url = isEditing ? `/students/${location.state.student._id}` : '/students';
      const response = await authFetch(url, {
        method,
        body: formData,
      });
      if (response.ok) {
        setOpenDialog(true);
      } else {
        const result = await response.json();
        alert('Erreur: ' + (result.error || result.message));
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Erreur lors de l\'enregistrement.');
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    navigate('/students');
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 4, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', boxShadow: 3 }}>
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold', color: 'primary.main' }}>
          {isEditing ? '📝 Modifier l\'Étudiant' : '👤 Ajouter un Étudiant'}
        </Typography>

        <Box component="form" onSubmit={handleValider} sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {/* Photo Section */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, p: 3, bgcolor: 'background.default', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6" color="text.secondary">Photo de profil</Typography>
            <Box sx={{ position: 'relative' }}>
              <Avatar
                src={photoPreview}
                sx={{ width: 150, height: 150, border: '4px solid', borderColor: 'primary.main', boxShadow: 2 }}
              >
                {student.firstname?.[0]}{student.lastname?.[0]}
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

          {/* Personal Info */}
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField label="ID Étudiant" name="id" value={student.id} onChange={handleChange} required fullWidth type="number" />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField label="Prénom" name="firstname" value={student.firstname} onChange={handleChange} required fullWidth />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField label="Nom" name="lastname" value={student.lastname} onChange={handleChange} required fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Email" name="email" value={student.email} onChange={handleChange} required fullWidth type="email" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Mot de passe" name="password" value={student.password} onChange={handleChange}
                required={!isEditing} fullWidth type="password"
                helperText={isEditing ? "Laisser vide si inchangé" : "Requis pour le compte"}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 1 }} />

          {/* Address & Education */}
          <Typography variant="h6" color="text.secondary">Coordonnées et Formation</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField label="Rue" name="street" value={student.street} onChange={handleChange} fullWidth />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField label="Ville" name="city" value={student.city} onChange={handleChange} fullWidth />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField label="Code Postal" name="zipCode" value={student.zipCode} onChange={handleChange} fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Diplôme / Formation</InputLabel>
                <Select name="diploma" value={student.diploma} label="Diplôme / Formation" onChange={handleChange}>
                  <MenuItem value=""><em>Aucun</em></MenuItem>
                  {diplomas.map(d => <MenuItem key={d._id} value={d._id}>{d.name}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Promotion (Semestre/Année)" name="promotion" value={student.promotion} onChange={handleChange} fullWidth />
            </Grid>
          </Grid>

          <Divider sx={{ my: 1 }} />

          {/* Grades Section */}
          <Box>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>Notes et Matières</Typography>
            <TextField
              placeholder="Rechercher une matière..." fullWidth size="small" sx={{ mb: 2 }}
              value={courseSearch} onChange={(e) => setCourseSearch(e.target.value)}
            />
            <TableContainer component={Paper} variant="outlined" sx={{ bgcolor: 'background.default' }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'action.hover' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>Matière</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} width="150">Note (/20)</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} width="100">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {grades.map((grade, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Select
                          value={grade.courseId}
                          onChange={(e) => updateGrade(index, 'courseId', e.target.value)}
                          fullWidth size="small" displayEmpty
                        >
                          <MenuItem value="" disabled>Choisir une matière</MenuItem>
                          {filteredCourses.map(c => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
                        </Select>
                      </TableCell>
                      <TableCell>
                        <TextField
                          value={grade.grade} type="number" size="small" fullWidth
                          onChange={(e) => updateGrade(index, 'grade', e.target.value)}
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton color="error" onClick={() => removeGradeRow(index)} disabled={grades.length === 1}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <Button onClick={addGradeRow} sx={{ mt: 2 }} variant="text">
              + Ajouter une ligne de note
            </Button>
          </Box>

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
            <Button variant="outlined" onClick={() => navigate('/students')}>Annuler</Button>
            <Button type="submit" variant="contained" startIcon={<SaveIcon />}>
              {isEditing ? 'Enregistrer les modifications' : 'Créer l\'étudiant'}
            </Button>
          </Box>
        </Box>
      </Paper>

      <Dialog open={openDialog} onClose={handleCloseDialog} PaperProps={{ sx: { bgcolor: 'background.paper', borderRadius: 3 } }}>
        <DialogTitle sx={{ color: 'primary.main', fontWeight: 'bold' }}>Confirmation</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: 'text.primary' }}>L'étudiant a été {isEditing ? 'mis à jour' : 'créé'} avec succès.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} variant="contained">OK</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default FormulaireEtudiant;