import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, TextField, Button, Typography, Container, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';

const FormulaireEtudiant = () => {
  const [student, setStudent] = useState({
    firstname: '',
    lastname: '',
  });
  const [openDialog, setOpenDialog] = useState(false);
  const navigate = useNavigate();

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
    try {
      const response = await fetch('http://localhost:8010/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(student),
      });
      if (response.ok) {
        alert('Étudiant ajouté avec succès!');
        // Reset form
        setStudent({
          firstname: '',
          lastname: '',
        });
      } else {
        alert('Erreur lors de l\'ajout de l\'étudiant.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Erreur lors de l\'ajout de l\'étudiant.');
    }
  };

  const handleValider = async () => {
    // Save the student
    try {
      const response = await fetch('http://localhost:8010/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(student),
      });
      if (response.ok) {
        setOpenDialog(true);
      } else {
        alert('Erreur lors de l\'ajout de l\'étudiant.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Erreur lors de l\'ajout de l\'étudiant.');
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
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
          Ajouter un Étudiant
        </Typography>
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
        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          <Button type="submit" variant="contained" color="primary">
            Ajouter
          </Button>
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