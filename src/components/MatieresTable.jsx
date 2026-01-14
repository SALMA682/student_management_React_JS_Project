import * as React from 'react';
import { useState } from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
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
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import CircularProgress from '@mui/material/CircularProgress';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import InfoIcon from '@mui/icons-material/Info';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import IconButton from '@mui/material/IconButton';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Modal from './Modal';
import AddMatiereModal from './AddMatiereModal';
import EditMatiereModal from './EditMatiereModal';

function MatieresTable() {
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [matiereToEdit, setMatiereToEdit] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseNotes, setCourseNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesError, setNotesError] = useState(null);
  const [coursesList, setCoursesList] = useState([]);
  const [gradesList, setGradesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const rowsPerPage = 10;

  const handleEditClick = (course) => {
    setMatiereToEdit(course);
    setEditModalOpen(true);
  };

  const handleMatiereEdited = (updatedCourse) => {
    setCoursesList((prev) => prev.map(c => {
      if ((c._id && updatedCourse._id && c._id === updatedCourse._id) || (c.id && updatedCourse.id && c.id === updatedCourse.id)) {
        return { ...c, ...updatedCourse };
      }
      return c;
    }));
    setEditModalOpen(false);
    setMatiereToEdit(null);
    setSnackbarMsg('Matière modifiée avec succès');
    setSnackbarSeverity('success');
    setSnackbarOpen(true);
  };

  const handleMatiereAdded = () => {
    window.location.reload();
  };

  React.useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [coursesRes, gradesRes] = await Promise.all([
          fetch('http://localhost:8010/api/courses'),
          fetch('http://localhost:8010/api/grades'),
        ]);
        if (!coursesRes.ok || !gradesRes.ok) throw new Error('Erreur lors du chargement des données');
        const coursesData = await coursesRes.json();
        const gradesData = await gradesRes.json();
        setCoursesList(coursesData);
        setGradesList(gradesData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const coursesWithStats = React.useMemo(() => {
    return coursesList.map(course => {
      const notes = gradesList.filter(g => {
        if (typeof g.course === 'string') {
          return g.course === (course._id || course.id);
        } else if (g.course && (g.course._id || g.course.id)) {
          return (g.course._id || g.course.id) === (course._id || course.id);
        }
        return false;
      });
      const count = notes.length;
      const average = count > 0 ? (notes.reduce((sum, n) => sum + n.grade, 0) / count).toFixed(2) : '-';
      return {
        ...course,
        count,
        average: average === '-' ? average : parseFloat(average),
      };
    });
  }, [coursesList, gradesList]);

  const sortedData = React.useMemo(() => {
    let sortableData = [...coursesWithStats];
    if (sortConfig.key) {
      sortableData.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];
<<<<<<< HEAD
        
        if (aValue === '-') aValue = -1;
        if (bValue === '-') bValue = -1;
        
=======

        if (aValue === '-') aValue = -1;
        if (bValue === '-') bValue = -1;

>>>>>>> origin/master
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableData;
  }, [sortConfig, coursesWithStats]);

  const filteredData = sortedData.filter((course) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      course.name.toLowerCase().includes(searchLower) ||
<<<<<<< HEAD
=======
      course.code?.toLowerCase().includes(searchLower) ||
      course.description?.toLowerCase().includes(searchLower) ||
>>>>>>> origin/master
      course.count.toString().includes(searchLower) ||
      course.average.toString().includes(searchLower)
    );
  });

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) {
      return <ArrowUpwardIcon style={{ opacity: 0.3, fontSize: 18, marginLeft: 4 }} />;
    }
    return sortConfig.direction === 'asc'
      ? <ArrowUpwardIcon style={{ fontSize: 18, color: '#61dafb', marginLeft: 4 }} />
      : <ArrowDownwardIcon style={{ fontSize: 18, color: '#61dafb', marginLeft: 4 }} />;
  };

  const handleOpenModal = async (course) => {
    setSelectedCourse(course);
    setModalOpen(true);
    setNotesLoading(true);
    setNotesError(null);
    try {
      const res = await fetch(`http://localhost:8010/api/grades?course=${encodeURIComponent(course.name)}`);
      if (!res.ok) throw new Error('Erreur lors du chargement des notes');
      const data = await res.json();
      setCourseNotes(data);
    } catch (err) {
      setNotesError(err.message);
      setCourseNotes([]);
    } finally {
      setNotesLoading(false);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedCourse(null);
    setCourseNotes([]);
    setNotesError(null);
  };

  const getCourseStudents = () => {
    if (notesLoading) return 'loading';
    if (notesError) return 'error';
    return courseNotes.map(row => ({
      student: row.student ? `${row.student.firstname} ${row.student.lastname}` : '',
      id: row.student ? row.student.id : '',
      grade: row.grade,
<<<<<<< HEAD
      date: row.date,
      professor: row.course && row.course.professor ? row.course.professor : null
    }));
  };

=======
      date: row.date
    }));
  };

  const getPrerequisiteNames = (prerequisites) => {
    if (!prerequisites || prerequisites.length === 0) return [];
    return prerequisites.map(prereq => {
      if (typeof prereq === 'string') {
        const found = coursesList.find(c => (c._id || c.id) === prereq);
        return found ? found.name : prereq;
      }
      return prereq.name || prereq;
    });
  };
  const downloadSyllabusPDF = (course) => {
    if (course.syllabus) {
      // Si la matière a un fichier syllabus, on le télécharge via l'API
      const syllabusUrl = `http://localhost:8010/api/courses/${course._id || course.id}/syllabus`;
      window.open(syllabusUrl, '_blank');
    } else {
      // Sinon on génère un PDF par défaut
      alert('Aucun syllabus disponible pour cette matière');
    }
  };


>>>>>>> origin/master
  return (
    <>
      <Snackbar open={snackbarOpen} autoHideDuration={2500} onClose={() => setSnackbarOpen(false)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMsg}
        </Alert>
      </Snackbar>
<<<<<<< HEAD
      
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: 32 }}>
        <TextField
          fullWidth
          placeholder="Rechercher..."
=======

      <div style={{ maxWidth: 1400, margin: '0 auto', padding: 32 }}>
        <TextField
          fullWidth
          placeholder="Rechercher par nom, code, description..."
>>>>>>> origin/master
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{
            marginBottom: '20px',
            '& .MuiOutlinedInput-root': {
              color: '#e0e0e0',
              '& fieldset': { borderColor: 'rgba(97, 218, 251, 0.3)' },
              '&:hover fieldset': { borderColor: 'rgba(97, 218, 251, 0.5)' },
              '&.Mui-focused fieldset': { borderColor: '#61dafb' },
            },
            '& .MuiInputBase-input': { color: '#e0e0e0' },
          }}
        />

        <div style={{ marginBottom: '20px', textAlign: 'right' }}>
          <Button
            variant="contained"
            onClick={() => setAddModalOpen(true)}
            sx={{
              backgroundColor: '#61dafb',
              color: '#000',
              fontWeight: 'bold',
              padding: '10px 24px',
              '&:hover': { backgroundColor: '#4aa8cc' },
            }}
          >
            + Ajouter une matière
          </Button>
        </div>

        <AddMatiereModal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          onAdded={handleMatiereAdded}
        />

        {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <CircularProgress sx={{ color: '#61dafb' }} />
            <p style={{ color: '#888', marginTop: '10px' }}>Chargement...</p>
          </div>
        ) : (
<<<<<<< HEAD
          <TableContainer 
            component={Paper}
            sx={{ 
=======
          <TableContainer
            component={Paper}
            sx={{
>>>>>>> origin/master
              backgroundColor: '#2d2d2d',
              boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
            }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ borderBottom: '2px solid #444' }}>
<<<<<<< HEAD
                  <TableCell 
                    align="center"
                    onClick={() => handleSort('name')}
                    sx={{ 
                      color: '#61dafb', 
                      fontWeight: 'bold', 
=======
                  <TableCell
                    align="center"
                    onClick={() => handleSort('name')}
                    sx={{
                      color: '#61dafb',
                      fontWeight: 'bold',
>>>>>>> origin/master
                      fontSize: '1.1rem',
                      cursor: 'pointer',
                      userSelect: 'none',
                      '&:hover': { backgroundColor: '#383838' }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      Matière
                      <SortIcon column="name" />
                    </div>
                  </TableCell>
<<<<<<< HEAD
                  <TableCell 
                    align="center"
                    onClick={() => handleSort('count')}
                    sx={{ 
                      color: '#61dafb', 
                      fontWeight: 'bold', 
=======
                  <TableCell
                    align="center"
                    sx={{
                      color: '#61dafb',
                      fontWeight: 'bold',
                      fontSize: '1.1rem'
                    }}
                  >
                    Code
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      color: '#61dafb',
                      fontWeight: 'bold',
                      fontSize: '1.1rem'
                    }}
                  >
                    Syllabus
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      color: '#61dafb',
                      fontWeight: 'bold',
                      fontSize: '1.1rem'
                    }}
                  >
                    Description
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      color: '#61dafb',
                      fontWeight: 'bold',
                      fontSize: '1.1rem'
                    }}
                  >
                    Pré-requis
                  </TableCell>
                  <TableCell
                    align="center"
                    onClick={() => handleSort('count')}
                    sx={{
                      color: '#61dafb',
                      fontWeight: 'bold',
>>>>>>> origin/master
                      fontSize: '1.1rem',
                      cursor: 'pointer',
                      userSelect: 'none',
                      '&:hover': { backgroundColor: '#383838' }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
<<<<<<< HEAD
                      Nombre de notes
                      <SortIcon column="count" />
                    </div>
                  </TableCell>
                  <TableCell 
                    align="center"
                    onClick={() => handleSort('average')}
                    sx={{ 
                      color: '#61dafb', 
                      fontWeight: 'bold', 
=======
                      Notes
                      <SortIcon column="count" />
                    </div>
                  </TableCell>
                  <TableCell
                    align="center"
                    onClick={() => handleSort('average')}
                    sx={{
                      color: '#61dafb',
                      fontWeight: 'bold',
>>>>>>> origin/master
                      fontSize: '1.1rem',
                      cursor: 'pointer',
                      userSelect: 'none',
                      '&:hover': { backgroundColor: '#383838' }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      Moyenne
                      <SortIcon column="average" />
                    </div>
                  </TableCell>
<<<<<<< HEAD
                  <TableCell 
                    align="center"
                    sx={{ 
                      color: '#61dafb', 
                      fontWeight: 'bold', 
                      fontSize: '1.1rem'
                    }}
                  >
                    Professeur
                  </TableCell>
                  <TableCell 
                    align="center"
                    sx={{ 
                      color: '#61dafb', 
                      fontWeight: 'bold', 
                      fontSize: '1.1rem'
                    }}
                  >
                    Professeur référent
                  </TableCell>
                  <TableCell 
                    align="center"
                    sx={{ 
                      color: '#61dafb', 
                      fontWeight: 'bold', 
=======
                  <TableCell
                    align="center"
                    sx={{
                      color: '#61dafb',
                      fontWeight: 'bold',
>>>>>>> origin/master
                      fontSize: '1.1rem'
                    }}
                  >
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedData.length === 0 ? (
                  <TableRow>
<<<<<<< HEAD
                    <TableCell colSpan={6} align="center" sx={{ color: '#888', padding: '40px' }}>
=======
                    <TableCell colSpan={7} align="center" sx={{ color: '#888', padding: '40px' }}>
>>>>>>> origin/master
                      Aucun résultat trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((course, index) => (
<<<<<<< HEAD
                    <TableRow 
                      key={index}
                      sx={{ 
=======
                    <TableRow
                      key={index}
                      sx={{
>>>>>>> origin/master
                        borderBottom: '1px solid #444',
                        '&:hover': { backgroundColor: '#383838' }
                      }}
                    >
                      <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                        {course.name}
                      </TableCell>
                      <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
<<<<<<< HEAD
=======
                        {course.code || '-'}
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<PictureAsPdfIcon />}
                          onClick={() => downloadSyllabusPDF(course)}
                          sx={{
                            borderColor: '#ff1744',
                            color: '#ff1744',
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                            '&:hover': {
                              backgroundColor: 'rgba(255, 23, 68, 0.1)',
                              borderColor: '#d50000'
                            }
                          }}
                        >
                          PDF
                        </Button>
                      </TableCell>
                      <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '0.9rem', maxWidth: '200px' }}>
                        {course.description ? (
                          <Tooltip title={course.description} arrow>
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '5px',
                              cursor: 'pointer'
                            }}>
                              <span style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                maxWidth: '150px'
                              }}>
                                {course.description}
                              </span>
                              <InfoIcon sx={{ fontSize: 16, color: '#61dafb' }} />
                            </div>
                          </Tooltip>
                        ) : '-'}
                      </TableCell>
                      <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '0.9rem' }}>
                        {course.prerequisites && course.prerequisites.length > 0 ? (
                          <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', justifyContent: 'center' }}>
                            {getPrerequisiteNames(course.prerequisites).map((prereq, idx) => (
                              <Chip
                                key={idx}
                                label={prereq}
                                size="small"
                                sx={{
                                  backgroundColor: 'rgba(97, 218, 251, 0.2)',
                                  color: '#61dafb',
                                  fontSize: '0.75rem'
                                }}
                              />
                            ))}
                          </div>
                        ) : '-'}
                      </TableCell>
                      <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
>>>>>>> origin/master
                        {course.count}
                      </TableCell>
                      <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                        {course.average === '-' ? '-' : course.average.toFixed(2)}
                      </TableCell>
<<<<<<< HEAD
                      <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                        {course.professor ? `${course.professor.firstname} ${course.professor.lastname}` : '-'}
                      </TableCell>
                      <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                        {course.referentProfessor ? `${course.referentProfessor.firstname} ${course.referentProfessor.lastname}` : '-'}
                      </TableCell>
                      <TableCell align="center">
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => handleOpenModal(course)}
                            sx={{
                              backgroundColor: '#61dafb',
                              color: '#000',
                              fontWeight: '600',
                              fontSize: '0.75rem',
                              padding: '6px 12px',
                              textTransform: 'uppercase',
                              minWidth: 'auto',
                              '&:hover': { backgroundColor: '#4aa8cc' },
                            }}
                          >
                            Voir les notes
                          </Button>
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => handleEditClick(course)}
                            sx={{
                              borderColor: '#61dafb',
                              color: '#61dafb',
                              fontWeight: '600',
                              fontSize: '0.75rem',
                              padding: '6px 12px',
                              textTransform: 'uppercase',
                              minWidth: 'auto',
                              '&:hover': { 
                                borderColor: '#4aa8cc',
                                backgroundColor: 'rgba(97, 218, 251, 0.1)'
                              },
                            }}
                          >
                            Modifier
                          </Button>
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={async () => {
                              if (!course._id && !course.id) return;
                              if (window.confirm('Êtes-vous sûr de vouloir supprimer cette matière ?')) {
                                try {
                                  const res = await fetch(`http://localhost:8010/api/courses/${course._id || course.id}`, {
                                    method: 'DELETE',
                                  });
                                  if (!res.ok) throw new Error('Erreur lors de la suppression');
                                  setCoursesList(prev => prev.filter(c => (c._id || c.id) !== (course._id || course.id)));
                                  setSnackbarMsg('Matière supprimée');
                                  setSnackbarSeverity('warning');
                                  setSnackbarOpen(true);
                                } catch (err) {
                                  alert('Erreur lors de la suppression');
                                }
                              }
                            }}
                            sx={{
                              borderColor: '#ff5252',
                              color: '#ff5252',
                              fontWeight: '600',
                              fontSize: '0.75rem',
                              padding: '6px 12px',
                              textTransform: 'uppercase',
                              minWidth: 'auto',
                              '&:hover': { 
                                borderColor: '#d32f2f',
                                backgroundColor: 'rgba(255, 82, 82, 0.1)'
                              },
                            }}
                          >
                            Supprimer
                          </Button>
=======
                      <TableCell align="center">
                        <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', flexWrap: 'wrap' }}>


                          <Tooltip title="Voir les notes">
                            <IconButton
                              size="small"
                              onClick={() => handleOpenModal(course)}
                              sx={{
                                color: '#61dafb',
                                '&:hover': { backgroundColor: 'rgba(97, 218, 251, 0.1)' },
                              }}
                            >
                              <VisibilityIcon />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Modifier">
                            <IconButton
                              size="small"
                              onClick={() => handleEditClick(course)}
                              sx={{
                                color: '#61dafb',
                                '&:hover': { backgroundColor: 'rgba(97, 218, 251, 0.1)' },
                              }}
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Supprimer">
                            <IconButton
                              size="small"
                              onClick={async () => {
                                if (!course._id && !course.id) return;
                                if (window.confirm('Êtes-vous sûr de vouloir supprimer cette matière ?')) {
                                  try {
                                    const res = await fetch(`http://localhost:8010/api/courses/${course._id || course.id}`, {
                                      method: 'DELETE',
                                    });
                                    if (!res.ok) throw new Error('Erreur lors de la suppression');
                                    setCoursesList(prev => prev.filter(c => (c._id || c.id) !== (course._id || course.id)));
                                    setSnackbarMsg('Matière supprimée');
                                    setSnackbarSeverity('warning');
                                    setSnackbarOpen(true);
                                  } catch (err) {
                                    alert('Erreur lors de la suppression');
                                  }
                                }
                              }}
                              sx={{
                                color: '#ff5252',
                                '&:hover': { backgroundColor: 'rgba(255, 82, 82, 0.1)' },
                              }}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
>>>>>>> origin/master
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px' }}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            sx={{
              '& .MuiPaginationItem-root': {
                color: '#61dafb',
              },
              '& .Mui-selected': {
                backgroundColor: '#61dafb !important',
                color: '#000',
              },
            }}
            size="large"
          />
        </div>

        <p style={{ textAlign: 'center', color: '#888', marginTop: '20px', fontSize: '0.95rem' }}>
          Affichage de {startIndex + 1} à {Math.min(startIndex + rowsPerPage, filteredData.length)} sur{' '}
          {filteredData.length} résultat(s)
        </p>

        <Modal
          open={modalOpen}
          onClose={handleCloseModal}
          title={selectedCourse ? `Notes de ${selectedCourse.name}` : 'Détails'}
          data={
            getCourseStudents() === 'loading'
              ? []
              : getCourseStudents() === 'error'
                ? []
                : getCourseStudents()
          }
          columns={[
            { key: 'student', label: 'Étudiant' },
            { key: 'id', label: 'ID' },
            { key: 'grade', label: 'Note' },
            { key: 'date', label: 'Date' },
          ]}
        />

        <EditMatiereModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          matiere={matiereToEdit}
          onEdited={handleMatiereEdited}
        />
      </div>
    </>
  );
}

export default MatieresTable;