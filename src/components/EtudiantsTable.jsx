import * as React from 'react';
import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Pagination from '@mui/material/Pagination';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DescriptionIcon from '@mui/icons-material/Description';
import Modal from './Modal';

const API_BASE_URL = 'http://localhost:8010/api';

function EtudiantsTable() {
  const [students, setStudents] = useState([]);
  const [gradesData, setGradesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const rowsPerPage = 10;
  const navigate = useNavigate();

  // Récupérer les données de l'API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [studentsRes, gradesRes] = await Promise.all([
          fetch(`${API_BASE_URL}/students`),
          fetch(`${API_BASE_URL}/grades`)
        ]);

        if (!studentsRes.ok || !gradesRes.ok) {
          throw new Error('Erreur lors du chargement des données');
        }

        const studentsData = await studentsRes.json();
        const gradesDataResult = await gradesRes.json();

        setStudents(Array.isArray(studentsData) ? studentsData : []);
        setGradesData(Array.isArray(gradesDataResult) ? gradesDataResult : []);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Erreur API:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Mapping pour uniformiser les propriétés et filtrer les entrées incomplètes
  const mappedStudents = students
    .map(s => ({
      _id: s._id || s.id, 
      id: s.id || s._id || '',
      firstname: s.firstname || s.firstName || '',
      lastname: s.lastname || s.lastName || '',
    }))
    .filter(s => s.firstname && s.lastname);

  // Fonction de recherche
  const filteredData = mappedStudents.filter(student => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (student.id && student.id.toString().includes(searchLower)) ||
      (student.firstname && student.firstname.toLowerCase().includes(searchLower)) ||
      (student.lastname && student.lastname.toLowerCase().includes(searchLower))
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  // Gestion de la pagination
  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleOpenModal = student => {
    setSelectedStudent(student);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedStudent(null);
  };

  const handleEdit = (student) => {
    navigate('/ajouter-etudiant', { state: { student } });
  };

  const handleDelete = async (studentId) => {
  console.log('🔴 Tentative suppression ID:', studentId);
  
  if (window.confirm('Êtes-vous sûr de vouloir supprimer cet étudiant ?')) {
    try {
      const url = `${API_BASE_URL}/students/${studentId}`;
      console.log('🔴 URL:', url);
      
      const response = await fetch(url, {
        method: 'DELETE',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      
      console.log('🟢 Status:', response.status);
      console.log('🟢 OK:', response.ok);
      
      if (response.ok) {
        const result = await response.json();
        console.log('🟢 Résultat:', result);
        
        // Recharger les données depuis le serveur
        const studentsRes = await fetch(`${API_BASE_URL}/students`);
        const studentsData = await studentsRes.json();
        setStudents(Array.isArray(studentsData) ? studentsData : []);
        
        alert('Étudiant supprimé avec succès!');
      } else {
        const errorText = await response.text();
        console.error('🔴 Erreur:', errorText);
        alert('Erreur: ' + errorText);
      }
    } catch (error) {
      console.error('🔴 Erreur catch:', error);
      alert('Erreur de connexion: ' + error.message + '\n\nVérifiez que le serveur backend est démarré sur le port 8010');
    }
  }
};

  const generatePDF = (studentId) => {
    window.open(`${API_BASE_URL}/statistics/student-report/${studentId}`, '_blank');
  };

  const getStudentCourses = () => {
    if (!selectedStudent) return [];
    return gradesData
      .filter(row => row.student && row.student._id === selectedStudent._id)
      .map(row => ({
        course: row.course.name,
        grade: row.grade,
        date: row.date,
      }))
      .sort((a, b) => a.course.localeCompare(b.course));
  };

  return (
    <div className="content-fade-in">
      {/* Barre de recherche */}
      <div className="search-bar">
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Rechercher par ID, prénom ou nom..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          disabled={loading}
          sx={{
            '& .MuiOutlinedInput-root': {
              color: '#e0e0e0',
              '& fieldset': { borderColor: 'rgba(97, 218, 251, 0.3)' },
              '&:hover fieldset': { borderColor: 'rgba(97, 218, 251, 0.5)' },
              '&.Mui-focused fieldset': { borderColor: '#61dafb' },
            },
            '& .MuiInputBase-input': { color: '#e0e0e0' },
          }}
        />
      </div>

      {/* Bouton Ajouter Étudiant */}
      <div style={{ marginBottom: '20px', textAlign: 'right' }}>
        <Button
          variant="contained"
          onClick={() => navigate('/ajouter-etudiant')}
          sx={{
            backgroundColor: '#61dafb',
            color: '#000',
            '&:hover': { backgroundColor: '#4aa8cc' },
          }}
        >
          Ajouter Étudiant
        </Button>
      </div>
Erreur 
      {error && (
        <Alert severity="error" style={{ marginBottom: '20px' }}>
          Erreur de chargement: {error}
        </Alert>
      )}

      {/* Loading */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <CircularProgress sx={{ color: '#61dafb' }} />
          <p style={{ color: '#888', marginTop: '10px' }}>Chargement des étudiants...</p>
        </div>
      ) : (
        <>
        {/* 
      {/* Tableau */}
      <TableContainer component={Paper} sx={{ maxWidth: 800, margin: 'auto' }}>
        <Table sx={{ minWidth: 500 }} aria-label="etudiants table">
          <TableHead>
            <TableRow>
              <TableCell>
                ID
              </TableCell>
              <TableCell>
                Prénom
              </TableCell>
              <TableCell>
                Nom
              </TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="no-results">
                  Aucun résultat trouvé
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map(student => (
                <TableRow key={student._id}>
                  <TableCell component="th" scope="row">{student.id}</TableCell>
                  <TableCell>{student.firstname}</TableCell>
                  <TableCell>{student.lastname}</TableCell>
                  <TableCell>
                    <IconButton
                      onClick={() => handleEdit(student)}
                      sx={{ color: '#61dafb' }}
                      title="Modifier"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(student._id || student.id)}
                      sx={{ color: '#f44336' }}
                      title="Supprimer"
                    >
                      <DeleteIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => generatePDF(student._id)}
                      sx={{ color: '#4caf50' }}
                      title="Générer PDF"
                    >
                      <DescriptionIcon />
                    </IconButton>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => handleOpenModal(student)}
                      sx={{
                        backgroundColor: '#61dafb',
                        color: '#000',
                        '&:hover': { backgroundColor: '#4aa8cc' },
                      }}
                    >
                      Détails
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={handleCloseModal}
        title={
          selectedStudent
            ? `Matières de ${selectedStudent.firstname} ${selectedStudent.lastname}`
            : 'Détails'
        }
        data={getStudentCourses()}
        columns={[
          { key: 'course', label: 'Matière' },
          { key: 'grade', label: 'Note' },
          { key: 'date', label: 'Date' },
        ]}
      />

      {/* Pagination */}
      {filteredData.length > 0 && (
        <Pagination
          count={totalPages}
          page={currentPage}
          onChange={handlePageChange}
          color="primary"
          size="large"
          sx={{ marginTop: '30px' }}
        />
      )}

      <p style={{ textAlign: 'center', color: '#888', marginTop: '20px', fontSize: '14px' }}>
        Affichage de {startIndex + 1} à {Math.min(startIndex + rowsPerPage, filteredData.length)} sur{' '}
        {filteredData.length} résultat(s)
      </p>
        </>
      )}
    </div>
  );
}

export default EtudiantsTable;
