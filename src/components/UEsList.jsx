import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, Divider,
  Chip, CircularProgress, Paper, FormControl, InputLabel, Select, MenuItem,
  IconButton, CardActions
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PsychologyIcon from '@mui/icons-material/Psychology';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AddUEModal from './AddUEModal';
import EditUEModal from './EditUEModal';
import { authFetch } from '../utils/api';

function UEsList() {
  const [ues, setUes] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUE, setSelectedUE] = useState(null);
  const [promotionFilter, setPromotionFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUEs = async () => {
    setLoading(true);
    try {
      const response = await authFetch('/ues');
      const data = await response.json();
      setUes(Array.isArray(data) ? data : []);
      setError('');
    } catch (err) {
      setError('Erreur lors de la récupération des UEs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "Unités d'Enseignement - Student Management";
    fetchUEs();
  }, []);

  const filteredUes = promotionFilter
    ? ues.filter(ue => ue.promotion === promotionFilter)
    : ues;

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette UE ?')) {
      try {
        const response = await authFetch(`/ues/${id}`, { method: 'DELETE' });
        if (response.ok) {
          fetchUEs();
        }
      } catch (err) {
        setError('Erreur lors de la suppression');
      }
    }
  };

  const handleEdit = (ue) => {
    setSelectedUE(ue);
    setShowEditModal(true);
  };

  const promotions = [...new Set(ues.map(ue => ue.promotion))].filter(Boolean).sort();

  return (
    <Box sx={{ p: 4, bgcolor: 'background.default', minHeight: '100vh' }}>

      {/* Header */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <PsychologyIcon sx={{ fontSize: 40, color: 'primary.main' }} />
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
            Unités d'Enseignement (UE)
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setShowAddModal(true)}
          sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}
        >
          Ajouter une UE
        </Button>
      </Paper>

      {error && <Paper sx={{ p: 2, mb: 3, bgcolor: '#fdecea', color: '#611a15', border: '1px solid #f5c6cb' }}>{error}</Paper>}

      {/* filters */}
      <Box sx={{ mb: 4, display: 'flex', gap: 2, alignItems: 'center' }}>
        <FormControl sx={{ minWidth: 250 }}>
          <InputLabel>Filtrer par promotion</InputLabel>
          <Select
            value={promotionFilter}
            label="Filtrer par promotion"
            onChange={(e) => setPromotionFilter(e.target.value)}
            size="small"
          >
            <option value=""><em>Toutes les promotions</em></option>
            {promotions.map(promo => (
              <MenuItem key={promo} value={promo}>{promo}</MenuItem>
            ))}
          </Select>
        </FormControl>
        {promotionFilter && <Button onClick={() => setPromotionFilter('')}>Réinitialiser</Button>}
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>
      ) : filteredUes.length === 0 ? (
        <Typography sx={{ textAlign: 'center', color: 'text.secondary', py: 10 }}>Aucune UE trouvée</Typography>
      ) : (
        <Grid container spacing={3}>
          {filteredUes.map(ue => (
            <Grid item xs={12} md={6} lg={4} key={ue._id}>
              <Card sx={{
                height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3,
                bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider',
                transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 }
              }}>
                <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'primary.contrastText', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{ue.name}</Typography>
                  <Chip label={ue.code} size="small" sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white', fontWeight: 'bold' }} />
                </Box>

                <CardContent sx={{ flexGrow: 1 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Promotion</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{ue.promotion}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">Crédits ECTS</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{ue.creditPoints}</Typography>
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 2 }} />

                  <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <MenuBookIcon fontSize="small" /> Matières ({ue.courses?.length || 0})
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {ue.courses?.map(course => (
                      <Chip key={course._id} label={course.name} size="small" variant="outlined" />
                    ))}
                  </Box>

                  {ue.description && (
                    <Typography variant="body2" sx={{ mt: 2, fontStyle: 'italic', color: 'text.secondary' }}>
                      {ue.description}
                    </Typography>
                  )}
                </CardContent>

                <Divider />
                <CardActions sx={{ justifyContent: 'flex-end', p: 1.5, gap: 1 }}>
                  <Button size="small" startIcon={<EditIcon />} onClick={() => handleEdit(ue)}>Modifier</Button>
                  <Button size="small" startIcon={<DeleteIcon />} color="error" onClick={() => handleDelete(ue._id)}>Supprimer</Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {showAddModal && <AddUEModal onClose={() => setShowAddModal(false)} onUEAdded={fetchUEs} />}
      {showEditModal && selectedUE && <EditUEModal ue={selectedUE} onClose={() => setShowEditModal(false)} onUEUpdated={fetchUEs} />}
    </Box>
  );
}

export default UEsList;
