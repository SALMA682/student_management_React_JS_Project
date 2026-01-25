import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, Divider,
  Chip, CircularProgress, Paper, FormControl, InputLabel, Select, MenuItem,
  List, ListItem, ListItemText, ListItemIcon
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import PendingIcon from '@mui/icons-material/Pending';
import WarningIcon from '@mui/icons-material/Warning';
import { authFetch } from '../utils/api';

function UEValidationStatus() {
  const [students, setStudents] = useState([]);
  const [ues, setUes] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [validations, setValidations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = "Validation des UEs - Student Management";
    const fetchData = async () => {
      try {
        const [studentsRes, uesRes] = await Promise.all([
          authFetch('/students'),
          authFetch('/ues'),
        ]);

        const studentsData = await studentsRes.json();
        const uesData = await uesRes.json();

        setStudents(Array.isArray(studentsData) ? studentsData : []);
        setUes(Array.isArray(uesData) ? uesData : []);
      } catch (err) {
        setError('Erreur lors du chargement des données');
        console.error(err);
      }
    };

    fetchData();
  }, []);

  const handleStudentSelect = async (studentId) => {
    const student = students.find(s => s._id === studentId);
    if (!student) return;

    setSelectedStudent(student);
    setLoading(true);
    try {
      const validationPromises = ues.map(ue =>
        authFetch('/validate-ue', {
          method: 'POST',
          body: JSON.stringify({
            studentId: student._id,
            ueId: ue._id,
          }),
        })
          .then(res => res.ok ? res.json() : null)
      );

      const results = await Promise.all(validationPromises);
      setValidations(results.filter(r => r !== null).map(r => r.validation));
      setError('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getValidationStatus = (ueId) => {
    return validations.find(v => v.ue._id === ueId);
  };

  return (
    <Box sx={{ p: 4, bgcolor: 'background.default', minHeight: '100vh' }}>

      {/* Header */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 3, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', boxShadow: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'primary.main', mb: 3 }}>
          Statut de Validation des UEs
        </Typography>

        <Box sx={{ maxWidth: 500 }}>
          <FormControl fullWidth>
            <InputLabel>Sélectionner un étudiant</InputLabel>
            <Select
              value={selectedStudent?._id || ''}
              label="Sélectionner un étudiant"
              onChange={(e) => handleStudentSelect(e.target.value)}
            >
              <MenuItem value="" disabled>-- Choisir un étudiant --</MenuItem>
              {students.map(student => (
                <MenuItem key={student._id} value={student._id}>
                  {student.firstname} {student.lastname} (ID: {student.id})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {error && <Paper sx={{ p: 2, mb: 3, bgcolor: '#fdecea', color: '#611a15' }}>{error}</Paper>}

      {selectedStudent && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
            Résultats pour: {selectedStudent.firstname} {selectedStudent.lastname}
          </Typography>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>
          ) : ues.length === 0 ? (
            <Typography sx={{ textAlign: 'center', color: 'text.secondary', py: 10 }}>Aucune UE trouvée</Typography>
          ) : (
            <Grid container spacing={3}>
              {ues.map(ue => {
                const validation = getValidationStatus(ue._id);
                return (
                  <Grid item xs={12} md={6} key={ue._id}>
                    <Card sx={{
                      borderRadius: 3, bgcolor: 'background.paper', border: '1px solid',
                      borderColor: validation?.isValidated ? 'success.main' : 'divider',
                      boxShadow: 2
                    }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{ue.name}</Typography>
                          <Chip label={ue.code} size="small" />
                        </Box>

                        <Grid container spacing={2} sx={{ mb: 2 }}>
                          <Grid item xs={4}>
                            <Typography variant="caption" color="text.secondary">Promotion</Typography>
                            <Typography variant="body2">{ue.promotion}</Typography>
                          </Grid>
                          <Grid item xs={4}>
                            <Typography variant="caption" color="text.secondary">Crédits</Typography>
                            <Typography variant="body2">{ue.creditPoints} ECTS</Typography>
                          </Grid>
                          <Grid item xs={4}>
                            <Typography variant="caption" color="text.secondary">Moyenne min.</Typography>
                            <Typography variant="body2">{ue.minAverageForValidation}/100</Typography>
                          </Grid>
                        </Grid>

                        <Divider sx={{ my: 2 }} />

                        {validation ? (
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                              {validation.isValidated ?
                                <CheckCircleIcon color="success" /> :
                                <CancelIcon color="error" />
                              }
                              <Typography sx={{ fontWeight: 'bold', color: validation.isValidated ? 'success.main' : 'error.main' }}>
                                {validation.isValidated ? 'Validée' : 'Non Validée'}
                              </Typography>
                              <Typography sx={{ ml: 'auto', fontWeight: 'bold' }}>
                                Moyenne: {validation.averageGrade}/100
                              </Typography>
                            </Box>

                            {validation.hasEliminatoryGrade && (
                              <Box sx={{ bgcolor: 'error.main', color: 'white', p: 1, borderRadius: 1, display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <WarningIcon fontSize="small" />
                                <Typography variant="caption" sx={{ fontWeight: 'bold' }}>Note éliminatoire détectée</Typography>
                              </Box>
                            )}

                            <List size="small" dense sx={{ bgcolor: 'action.hover', borderRadius: 2 }}>
                              {validation.courseGrades?.map((cg, idx) => (
                                <ListItem key={idx} divider={idx < validation.courseGrades.length - 1}>
                                  <ListItemText
                                    primary={cg.course?.name || cg.course?.code || 'Matière'}
                                    sx={{ '& .MuiTypography-root': { fontWeight: cg.isEliminatory ? 'bold' : 400, color: cg.isEliminatory ? 'error.main' : 'inherit' } }}
                                  />
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{cg.grade}/100</Typography>
                                    {cg.isEliminatory && <Chip label="ÉLİM." size="small" color="error" />}
                                  </Box>
                                </ListItem>
                              ))}
                            </List>
                          </Box>
                        ) : (
                          <Box sx={{ py: 2, textAlign: 'center', bgcolor: 'action.hover', borderRadius: 2 }}>
                            <PendingIcon color="disabled" sx={{ fontSize: 40, mb: 1 }} />
                            <Typography variant="body2" color="text.secondary">Pas de notes enregistrées</Typography>
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Box>
      )}
    </Box>
  );
}

export default UEValidationStatus;
