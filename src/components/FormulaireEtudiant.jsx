import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Box, TextField, Button, Typography, Container, Dialog, DialogTitle, DialogContent, DialogActions, Table, TableBody, TableCell, TableHead, TableRow, Select, MenuItem, FormControl, InputLabel } from '@mui/material';

const FormulaireEtudiant = () => {
  const [student, setStudent] = useState({
    id: '',
    firstname: '',
    lastname: '',
    promotion: '',
    diploma: ''
  });
  const [courses, setCourses] = useState([]);
  const [diplomas, setDiplomas] = useState([]);
  const [grades, setGrades] = useState([{ courseId: '', grade: '' }]);
  const [openDialog, setOpenDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [courseSearch, setCourseSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    fetch('http://localhost:8010/api/courses')
      .then(res => res.json())
      .then(data => setCourses(Array.isArray(data) ? data : []))
      .catch(err => console.error('Error fetching courses:', err));

    fetch('http://localhost:8010/api/diplomas')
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
      });
      setIsEditing(true);
      // Fetch grades for the student
      fetch(`http://localhost:8010/api/grades?student=${editStudent._id}`)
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

  const handleAjouter = async (e) => {
    e.preventDefault();
    // Save the student
    const data = {
      id: student.id,
      firstname: student.firstname,
      lastname: student.lastname,
      promotion: student.promotion,
      grades: grades.filter(g => g.courseId && g.grade !== ''),
    };
    
    try {
      const response = await fetch('http://localhost:8010/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      if (response.ok) {
        alert('Étudiant ajouté avec succès!');
        setStudent({
          id: '',
          firstname: '',
          lastname: '',
          promotion: '',
          diploma: ''
        });
        setGrades([{courseId: '', grade: ''}]);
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
    const data = {
      id: student.id,
      firstname: student.firstname,
      lastname: student.lastname,
      promotion: student.promotion,
      diploma: student.diploma,
      grades: grades.filter(g => g.courseId && g.grade !== ''),
    };

    try {
      const method = isEditing ? 'PUT' : 'POST';
      const url = isEditing ? `http://localhost:8010/api/students/${location.state.student._id}` : 'http://localhost:8010/api/students';
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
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
      diploma: ''
    });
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
          label="Promotion"
          variant="outlined"
          name="promotion"
          value={student.promotion}
          onChange={handleChange}
          placeholder="ex: L1, L2, M1"
          required
        />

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
                        <MenuItem key={course._id} value={course._id} sx={{ color: 'white' }}>{course.name}</MenuItem>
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
          <Button type="submit" variant="contained" color="primary">
            Ajouter
          </Button>
          <Button variant="outlined" color="secondary" onClick={handleValider}>
            {isEditing ? 'Modifier' : 'Valider'}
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