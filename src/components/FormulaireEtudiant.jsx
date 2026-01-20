import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Box, TextField, Button, Typography, Container, Dialog, DialogTitle, DialogContent, DialogActions, Table, TableBody, TableCell, TableHead, TableRow, Select, MenuItem, FormControl, InputLabel, Avatar } from '@mui/material';
import { authFetch } from '../utils/api';
import { Box, TextField, Button, Typography, Container, Dialog, DialogTitle, DialogContent, DialogActions, Table, TableBody, TableCell, TableHead, TableRow, Select, MenuItem, FormControl, InputLabel, Avatar } from '@mui/material';
import PhotoCamera from '@mui/icons-material/PhotoCamera';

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
      // Fetch grades for the student
      authFetch(`/grades?student=${editStudent._id}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            const gradesData = data
              .filter(g => g.course) // Filter out grades with deleted courses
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

  const handleAjouter = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('id', student.id);
    formData.append('firstname', student.firstname);
    formData.append('lastname', student.lastname);
    formData.append('email', student.email);
    formData.append('password', student.password);
    formData.append('promotion', student.promotion);
    formData.append('diploma', student.diploma);
    formData.append('street', student.street);
    formData.append('city', student.city);
    formData.append('zipCode', student.zipCode);
    formData.append('country', student.country);
    formData.append('grades', JSON.stringify(grades.filter(g => g.courseId && g.grade !== '')));

    if (photoFile) {
      formData.append('photo', photoFile);
    }

    try {
      const response = await authFetch('/students', {
        method: 'POST',
        body: formData,
      });
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Étudiant ajouté:', data);
        console.log('📸 Photo URL:', data.student?.photo);
        alert('Étudiant ajouté avec succès!');
        // Reset form
        setStudent({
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
        setPhotoFile(null);
        setPhotoPreview(null);
        setGrades([{ courseId: '', grade: '' }]);
        navigate('/etudiants');
      } else {
        alert('Erreur lors de l\'ajout de l\'étudiant.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Erreur lors de l\'ajout de l\'étudiant.');
    }
  };

  const handleValider = async () => {
    const formData = new FormData();
    formData.append('id', student.id);
    formData.append('firstname', student.firstname);
    formData.append('lastname', student.lastname);
    formData.append('email', student.email);
    formData.append('password', student.password);
    formData.append('promotion', student.promotion);
    formData.append('diploma', student.diploma);
    formData.append('street', student.street);
    formData.append('city', student.city);
    formData.append('zipCode', student.zipCode);
    formData.append('country', student.country);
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
      const result = await response.json();
      if (response.ok) {
        setOpenDialog(true);
      } else {
        alert('Erreur: ' + result.error);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Erreur lors de l\'ajout de l\'étudiant.');
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    // Reset form
    setStudent({
      id: '',
      firstname: '',
      lastname: '',
      promotion: '',
      diploma: '',
      street: '',
      city: '',
      zipCode: '',
      country: ''
    });
    setPhotoFile(null);
    setPhotoPreview(null);
    setGrades([{ courseId: '', grade: '' }]);
    // Redirect to Etudiants page
    navigate('/etudiants');
  };

  return (
    <Container maxWidth="sm">
      <Box
        component="form"
        onSubmit={handleAjouter}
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
          {isEditing ? 'Modifier un Étudiant' : 'Ajouter un Étudiant'}
        </Typography>

        {/* Photo Upload Section */}
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, py: 2, borderRadius: 2, backgroundColor: '#f5f5f5' }}>
          <Typography variant="h6">Photo de l'étudiant</Typography>
          {photoPreview && (
            <Avatar
              src={photoPreview}
              alt="Aperçu de la photo"
              sx={{ width: 120, height: 120, border: '3px solid #1976d2' }}
            />
          )}
          <Button
            variant="contained"
            component="label"
            startIcon={<PhotoCamera />}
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
        <TextField
          label="Email"
          variant="outlined"
          name="email"
          value={student.email}
          onChange={handleChange}
          required
          type="email"
        />
        <TextField
          label="Mot de passe (Temporaire)"
          variant="outlined"
          name="password"
          value={student.password}
          onChange={handleChange}
          required={!isEditing} // Requis seulement à la création
          type="password"
          helperText={!isEditing ? "Mot de passe temporaire pour la première connexion" : "Laisser vide si inchangé"}
        />
        <TextField
          label="Promotion"
          variant="outlined"
          name="promotion"
          value={student.promotion}
          onChange={handleChange}
          placeholder="ex: L1, L2, M1"
          required
        />

        {/* Address Section */}
        <Box sx={{ mt: 2 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>Adresse</Typography>
          <TextField
            label="Rue"
            variant="outlined"
            name="street"
            value={student.street}
            onChange={handleChange}
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Ville"
            variant="outlined"
            name="city"
            value={student.city}
            onChange={handleChange}
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Code Postal"
            variant="outlined"
            name="zipCode"
            value={student.zipCode}
            onChange={handleChange}
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Pays"
            variant="outlined"
            name="country"
            value={student.country}
            onChange={handleChange}
            fullWidth
          />
        </Box>

        <FormControl fullWidth sx={{ mt: 2 }}>
          <InputLabel id="diploma-select-label">Diplôme (Formation)</InputLabel>
          <Select
            labelId="diploma-select-label"
            id="diploma-select"
            name="diploma"
            value={student.diploma}
            label="Diplôme (Formation)"
            onChange={handleChange}
          >
            <MenuItem value="">
              <em>Aucun</em>
            </MenuItem>
            {diplomas.map((diploma) => (
              <MenuItem key={diploma._id} value={diploma._id}>
                {diploma.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>


        <Box sx={{ mt: 2 }}>
          <Typography variant="h6">Assigner des notes aux matières</Typography>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Rechercher une matière..."
            value={courseSearch}
            onChange={(e) => setCourseSearch(e.target.value)}
            sx={{ mb: 2 }}
          />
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
                      <MenuItem value="" disabled sx={{ color: 'white' }}>Choisir une matière</MenuItem>
                      {filteredCourses.map(course => (
                        <MenuItem key={course._id} value={course._id} sx={{ color: '#000' }}>{course.name}</MenuItem>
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
          {/* Suppressed "Ajouter" button if Editing, to avoid confusion. Or keep both?
              User wants Edit to work. "Valider" handles both.
              The original code had "Ajouter" doing a POST to /students without ID check sometimes?
              I'll keep "Ajouter" button but maybe it should be type="button" if we rely on "Valider"?
              "Ajouter" (submit) triggers handleAjouter.
              "Valider" triggers handleValider.
              I'll keep logic as is but cleaned up.
          */}
          {!isEditing && (
            <Button type="submit" variant="contained" color="primary">
              Ajouter
            </Button>
          )}
          <Button variant="outlined" color="secondary" onClick={handleValider}>
            {isEditing ? 'Modifier' : 'Valider (Complet)'}
          </Button>
        </Box>
      </Box>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>Confirmation</DialogTitle>
        <DialogContent>
          <Typography>Étudiant {isEditing ? 'modifié' : 'ajouté'} avec succès!</Typography>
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