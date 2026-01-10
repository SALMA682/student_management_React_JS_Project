import React, { useState, useEffect } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import AddIcon from '@mui/icons-material/Add';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';

const API_BASE_URL = "http://localhost:8010/api";

function AddEditDiplomaModal({ open, onClose, diploma, onSave }) {
    const [name, setName] = useState('');
    const [ues, setUes] = useState([]);
    const [availableCourses, setAvailableCourses] = useState([]);

    useEffect(() => {
        fetch(`${API_BASE_URL}/courses`)
            .then(res => res.json())
            .then(data => setAvailableCourses(data))
            .catch(err => console.error(err));
    }, []);

    useEffect(() => {
        if (diploma) {
            setName(diploma.name);
            setUes(diploma.ues.map(ue => ({
                ...ue,
                courses: ue.courses.map(c => c._id || c) // Ensure we have IDs
            })));
        } else {
            setName('');
            setUes([{ name: 'UE 1', courses: [] }]);
        }
    }, [diploma, open]);

    const handleAddUE = () => {
        setUes([...ues, { name: `UE ${ues.length + 1}`, courses: [] }]);
    };

    const handleRemoveUE = (index) => {
        const newUes = [...ues];
        newUes.splice(index, 1);
        setUes(newUes);
    };

    const handleUEChange = (index, field, value) => {
        const newUes = [...ues];
        // Create new object for the modified UE to avoid mutation
        newUes[index] = { ...newUes[index], [field]: value };
        setUes(newUes);
    };

    const handleCourseChange = (index, courseId) => {
        const newUes = [...ues];
        const currentCourses = newUes[index].courses;
        // Toggle course selection
        let newCourses;
        if (currentCourses.includes(courseId)) {
            newCourses = currentCourses.filter(id => id !== courseId);
        } else {
            newCourses = [...currentCourses, courseId];
        }
        newUes[index] = { ...newUes[index], courses: newCourses };
        setUes(newUes);
    };

    const handleSubmit = () => {
        const data = { name, ues };
        onSave(data);
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { bgcolor: '#2d2d2d', color: '#e0e0e0' } }}>
            <DialogTitle sx={{ color: '#61dafb' }}>
                {diploma ? 'Modifier le diplôme' : 'Nouveau diplôme'}
            </DialogTitle>
            <DialogContent>
                <TextField
                    autoFocus
                    margin="dense"
                    label="Nom du Diplôme"
                    fullWidth
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    sx={{ mb: 3, '& input': { color: '#fff' }, '& label': { color: '#888' }, '& fieldset': { borderColor: '#444' } }}
                />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <Typography variant="h6" sx={{ color: '#61dafb' }}>Unités d'Enseignement (UE)</Typography>
                    <Button startIcon={<AddIcon />} variant="outlined" onClick={handleAddUE}>
                        Ajouter une UE
                    </Button>
                </div>

                {ues.map((ue, ueIndex) => (
                    <Box key={ueIndex} sx={{ border: '1px solid #444', borderRadius: 2, p: 2, mb: 2, bgcolor: '#1e1e1e' }}>
                        <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 12 }}>
                            <TextField
                                label="Nom de l'UE"
                                value={ue.name}
                                onChange={(e) => handleUEChange(ueIndex, 'name', e.target.value)}
                                size="small"
                                sx={{ flexGrow: 1, '& input': { color: '#fff' }, '& label': { color: '#888' } }}
                            />
                            <IconButton onClick={() => handleRemoveUE(ueIndex)} color="error">
                                <RemoveCircleOutlineIcon />
                            </IconButton>
                        </div>

                        <Typography variant="subtitle2" sx={{ mb: 1, color: '#aaa' }}>Matières incluses :</Typography>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {availableCourses.map(course => {
                                const isSelected = ue.courses.includes(course._id || course.id);
                                return (
                                    <Chip
                                        key={course._id || course.id}
                                        label={course.name}
                                        onClick={() => handleCourseChange(ueIndex, course._id || course.id)}
                                        color={isSelected ? "primary" : "default"}
                                        variant={isSelected ? "filled" : "outlined"}
                                        sx={{
                                            cursor: 'pointer',
                                            borderColor: isSelected ? 'transparent' : '#444',
                                            color: isSelected ? '#fff' : '#aaa'
                                        }}
                                    />
                                );
                            })}
                        </div>
                    </Box>
                ))}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} sx={{ color: '#888' }}>Annuler</Button>
                <Button onClick={handleSubmit} variant="contained" sx={{ bgcolor: '#61dafb', color: '#000', '&:hover': { bgcolor: '#4aa8cc' } }}>
                    Enregistrer
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default function DiplomasTable() {
    const [diplomas, setDiplomas] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [editingDiploma, setEditingDiploma] = useState(null);

    const fetchDiplomas = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/diplomas`);
            const data = await res.json();
            setDiplomas(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchDiplomas();
    }, []);

    const handleSave = async (data) => {
        try {
            const method = editingDiploma ? 'PUT' : 'POST';
            const url = editingDiploma ? `${API_BASE_URL}/diplomas/${editingDiploma._id}` : `${API_BASE_URL}/diplomas`;

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                fetchDiplomas();
                setOpenModal(false);
                setEditingDiploma(null);
            } else {
                const errData = await res.json();
                alert(`Erreur lors de l'enregistrement: ${errData.message || res.statusText}\n${errData.error || ''}`);
            }
        } catch (err) {
            console.error(err);
            alert("Erreur réseau ou serveur.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Voulez-vous vraiment supprimer ce diplôme ?')) {
            try {
                await fetch(`${API_BASE_URL}/diplomas/${id}`, { method: 'DELETE' });
                fetchDiplomas();
            } catch (err) {
                console.error(err);
            }
        }
    }

    return (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <Typography variant="h4" sx={{ color: '#61dafb', fontWeight: 'bold' }}>Gestion des Diplômes</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => { setEditingDiploma(null); setOpenModal(true); }}
                    sx={{ bgcolor: '#61dafb', color: '#000', fontWeight: 'bold' }}
                >
                    Nouveau Diplôme
                </Button>
            </div>

            <TableContainer component={Paper} sx={{ bgcolor: '#2d2d2d' }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ borderBottom: '2px solid #444' }}>
                            <TableCell sx={{ color: '#61dafb', fontWeight: 'bold' }}>Nom</TableCell>
                            <TableCell sx={{ color: '#61dafb', fontWeight: 'bold' }}>Composition</TableCell>
                            <TableCell align="right" sx={{ color: '#61dafb', fontWeight: 'bold' }}>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {diplomas.map((dip) => (
                            <TableRow key={dip._id} sx={{ '&:hover': { bgcolor: '#333' } }}>
                                <TableCell sx={{ color: '#e0e0e0', fontWeight: 'medium' }}>{dip.name}</TableCell>
                                <TableCell sx={{ color: '#aaa' }}>
                                    {dip.ues.map(ue => (
                                        <div key={ue._id}>
                                            <strong style={{ color: '#ddd' }}>{ue.name}:</strong> {ue.courses.length} matières
                                        </div>
                                    ))}
                                </TableCell>
                                <TableCell align="right">
                                    <IconButton onClick={() => { setEditingDiploma(dip); setOpenModal(true); }} sx={{ color: '#61dafb' }}>
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton onClick={() => handleDelete(dip._id)} sx={{ color: '#ff5252' }}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                        {diplomas.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={3} align="center" sx={{ color: '#888', py: 4 }}>
                                    Aucun diplôme configuré.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <AddEditDiplomaModal
                open={openModal}
                onClose={() => setOpenModal(false)}
                diploma={editingDiploma}
                onSave={handleSave}
            />
        </div>
    );
}
