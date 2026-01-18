import React, { useState, useEffect } from "react";
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { authFetch } from '../utils/api';

function AddMatiereModal({ open, onClose, onAdded }) {
  const [nom, setNom] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [syllabusFile, setSyllabusFile] = useState(null);
  const [prerequisites, setPrerequisites] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      // Charger la liste des matières disponibles pour les pré-requis
      authFetch('/courses')
        .then(res => res.json())
        .then(data => setAvailableCourses(data))
        .catch(err => console.error('Erreur lors du chargement des matières:', err));
    }
  }, [open]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type === 'application/pdf') {
        setSyllabusFile(file);
        setError(null);
      } else {
        setError('Veuillez sélectionner un fichier PDF');
        e.target.value = '';
        setSyllabusFile(null);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('name', nom);
      formData.append('code', code);
      formData.append('description', description);
      formData.append('prerequisites', JSON.stringify(prerequisites));

      if (syllabusFile) {
        formData.append('syllabus', syllabusFile);
      }

      const res = await authFetch('/courses', {
        method: "POST",
        body: formData
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Erreur lors de l'ajout");
      }

      // Réinitialiser le formulaire
      setNom("");
      setCode("");
      setDescription("");
      setSyllabusFile(null);
      setPrerequisites([]);

      onAdded && onAdded();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setNom("");
    setCode("");
    setDescription("");
    setSyllabusFile(null);
    setPrerequisites([]);
    setError(null);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          backgroundColor: '#2d2d2d',
          color: '#e0e0e0'
        }
      }}
    >
      <DialogTitle
        sx={{
          color: '#61dafb',
          fontWeight: 'bold',
          fontSize: '1.5rem',
          borderBottom: '2px solid #444',
          paddingBottom: '16px'
        }}
      >
        Ajouter une matière
      </DialogTitle>

      <DialogContent sx={{ paddingTop: '24px !important' }}>
        <form onSubmit={handleSubmit} className="add-course-form">
          {/* Nom de la matière */}
          <TextField
            fullWidth
            label="Nom de la matière"
            value={nom}
            onChange={e => setNom(e.target.value)}
            required
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: '#61dafb' },
                '&:hover fieldset': { borderColor: '#4aa8cc' },
                '&.Mui-focused fieldset': { borderColor: '#61dafb' },
              },
              '& .MuiInputLabel-root': { color: '#e0e0e0' },
              '& .MuiInputLabel-root.Mui-focused': { color: '#61dafb' },
              '& .MuiInputBase-input': { color: '#e0e0e0' },
            }}
          />

          {/* Code de la matière */}
          <TextField
            fullWidth
            label="Code de la matière"
            value={code}
            onChange={e => setCode(e.target.value)}
            required
            variant="outlined"
            placeholder="Ex: MATH101"
            sx={{
              marginTop: '16px',
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: '#61dafb' },
                '&:hover fieldset': { borderColor: '#4aa8cc' },
                '&.Mui-focused fieldset': { borderColor: '#61dafb' },
              },
              '& .MuiInputLabel-root': { color: '#e0e0e0' },
              '& .MuiInputLabel-root.Mui-focused': { color: '#61dafb' },
              '& .MuiInputBase-input': { color: '#e0e0e0' },
            }}
          />

          {/* Description */}
          <TextField
            fullWidth
            label="Description"
            value={description}
            onChange={e => setDescription(e.target.value)}
            multiline
            rows={3}
            variant="outlined"
            placeholder="Décrivez brièvement la matière..."
            sx={{
              marginTop: '16px',
              '& .MuiOutlinedInput-root': {
                '& fieldset': { borderColor: '#61dafb' },
                '&:hover fieldset': { borderColor: '#4aa8cc' },
                '&.Mui-focused fieldset': { borderColor: '#61dafb' },
              },
              '& .MuiInputLabel-root': { color: '#e0e0e0' },
              '& .MuiInputLabel-root.Mui-focused': { color: '#61dafb' },
              '& .MuiInputBase-input': { color: '#e0e0e0' },
            }}
          />

          {/* Upload Syllabus */}
          <div className="file-upload-wrapper" style={{ marginTop: '16px' }}>
            <label className="file-upload-label" style={{ display: 'block', marginBottom: '8px', color: '#e0e0e0' }}>
              Syllabus (PDF)
            </label>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#1e1e1e',
                color: '#e0e0e0',
                border: '1px solid #61dafb',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            />
            {syllabusFile && (
              <div className="file-selected-info" style={{ marginTop: '8px', color: '#61dafb', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PictureAsPdfIcon sx={{ fontSize: 18 }} />
                <span>Fichier sélectionné : {syllabusFile.name}</span>
              </div>
            )}
          </div>

          {/* Pré-requis */}
          <div className="prerequisites-wrapper" style={{ marginTop: '16px' }}>
            <label className="prerequisites-label" style={{ display: 'block', marginBottom: '8px', color: '#e0e0e0' }}>
              Pré-requis (optionnel)
            </label>
            <select
              multiple
              value={prerequisites}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, option => option.value);
                setPrerequisites(selected);
              }}
              style={{
                width: '100%',
                minHeight: '100px',
                padding: '10px',
                backgroundColor: '#1e1e1e',
                color: '#e0e0e0',
                border: '1px solid #61dafb',
                borderRadius: '4px',
                fontSize: '0.95rem'
              }}
            >
              {availableCourses.map(course => (
                <option
                  key={course._id || course.id}
                  value={course._id || course.id}
                  style={{
                    padding: '8px',
                    margin: '2px 0'
                  }}
                >
                  {course.name} ({course.code || 'N/A'})
                </option>
              ))}
            </select>
            <p className="prerequisites-hint" style={{ fontSize: '0.8rem', color: '#888', marginTop: '4px' }}>
              Maintenez Ctrl (ou Cmd sur Mac) pour sélectionner plusieurs matières
            </p>
          </div>

          {error && (
            <div style={{
              marginTop: '16px',
              color: "#ff5252",
              fontWeight: 500,
              padding: '12px',
              backgroundColor: 'rgba(255, 82, 82, 0.1)',
              borderRadius: '4px',
              border: '1px solid #ff5252'
            }}>
              {error}
            </div>
          )}
        </form>
      </DialogContent>

      <DialogActions sx={{ padding: '16px 24px', borderTop: '1px solid #444' }}>
        <Button
          onClick={handleClose}
          sx={{
            color: '#888',
            border: '1px solid #888',
            '&:hover': {
              color: '#aaa',
              borderColor: '#aaa',
              backgroundColor: 'rgba(136, 136, 136, 0.1)'
            }
          }}
        >
          Annuler
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={loading || !nom || !code}
          sx={{
            backgroundColor: loading || !nom || !code ? '#444 !important' : '#61dafb !important',
            color: loading || !nom || !code ? '#888 !important' : '#222 !important',
            '&:hover': {
              backgroundColor: loading || !nom || !code ? '#444 !important' : '#4aa8cc !important'
            }
          }}
        >
          {loading ? "Ajout en cours..." : "Ajouter la matière"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default AddMatiereModal;