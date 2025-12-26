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
        average,
      };
    });
  }, [coursesList, gradesList]);

  const sortedData = React.useMemo(() => {
    let sortableData = [...coursesWithStats];
    if (sortConfig.key) {
      sortableData.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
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
      return <ArrowUpwardIcon style={{ opacity: 0.3, fontSize: 18 }} />;
    }
    return sortConfig.direction === 'asc'
      ? <ArrowUpwardIcon style={{ fontSize: 18, color: '#61dafb' }} />
      : <ArrowDownwardIcon style={{ fontSize: 18, color: '#61dafb' }} />;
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
      date: row.date
    }));
  };

  return (
    <>
      <Snackbar open={snackbarOpen} autoHideDuration={2500} onClose={() => setSnackbarOpen(false)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMsg}
        </Alert>
      </Snackbar>
      
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{ color: '#e0e0e0' }}>Liste des matières</h2>
          <Button
            variant="contained"
            onClick={() => setAddModalOpen(true)}
            sx={{
              backgroundColor: '#61dafb',
              color: '#000',
              fontWeight: 'bold',
              padding: '10px 24px',
              textTransform: 'none',
              fontSize: 16,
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

        <TextField
          fullWidth
          placeholder="Rechercher..."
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

        {notesLoading && (
          <div style={{ textAlign: 'center', color: '#61dafb', marginTop: 16 }}>Chargement des notes...</div>
        )}
        {notesError && (
          <div style={{ textAlign: 'center', color: '#ff5252', marginTop: 16 }}>{notesError}</div>
        )}
        {error && <p style={{ color: 'red' }}>{error}</p>}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ color: '#888' }}>Chargement...</p>
          </div>
        ) : (
          <TableContainer 
            component={Paper}
            sx={{ 
              backgroundColor: '#2d2d2d',
              boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
            }}
          >
            <Table>
              <TableHead>
                <TableRow sx={{ borderBottom: '2px solid #444' }}>
                  <TableCell 
                    align="center"
                    onClick={() => handleSort('name')}
                    sx={{ 
                      color: '#61dafb', 
                      fontWeight: 'bold', 
                      fontSize: '1.1rem',
                      cursor: 'pointer'
                    }}
                  >
                    Matière <SortIcon column="name" />
                  </TableCell>
                  <TableCell 
                    align="center"
                    onClick={() => handleSort('count')}
                    sx={{ 
                      color: '#61dafb', 
                      fontWeight: 'bold', 
                      fontSize: '1.1rem',
                      cursor: 'pointer'
                    }}
                  >
                    Nombre de notes <SortIcon column="count" />
                  </TableCell>
                  <TableCell 
                    align="center"
                    onClick={() => handleSort('average')}
                    sx={{ 
                      color: '#61dafb', 
                      fontWeight: 'bold', 
                      fontSize: '1.1rem',
                      cursor: 'pointer'
                    }}
                  >
                    Moyenne <SortIcon column="average" />
                  </TableCell>
                  <TableCell 
                    align="center"
                    sx={{ 
                      color: '#61dafb', 
                      fontWeight: 'bold', 
                      fontSize: '1.1rem'
                    }}
                  />
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedData.map((course, index) => (
                  <TableRow 
                    key={index}
                    sx={{ 
                      borderBottom: '1px solid #444',
                      '&:hover': { backgroundColor: '#383838' }
                    }}
                  >
                    <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                      {course.name}
                    </TableCell>
                    <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                      {course.count}
                    </TableCell>
                    <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                      {course.average}
                    </TableCell>
                    <TableCell align="center">
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center' }}>
                        <Button
                          variant="contained"
                          size="medium"
                          onClick={() => handleOpenModal(course)}
                          sx={{
                            backgroundColor: '#61dafb',
                            color: '#000',
                            fontWeight: 'bold',
                            textTransform: 'none',
                            '&:hover': { backgroundColor: '#4aa8cc' },
                          }}
                        >
                          Voir les notes
                        </Button>
                        <Button
                          variant="contained"
                          size="medium"
                          onClick={() => handleEditClick(course)}
                          sx={{
                            backgroundColor: '#ffa726',
                            color: '#222',
                            fontWeight: 'bold',
                            textTransform: 'none',
                            '&:hover': { backgroundColor: '#ff9800' },
                          }}
                        >
                          Modifier
                        </Button>
                        <Button
                          variant="contained"
                          size="medium"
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
                            backgroundColor: '#ff5252',
                            color: '#fff',
                            fontWeight: 'bold',
                            textTransform: 'none',
                            '&:hover': { backgroundColor: '#d32f2f' },
                          }}
                        >
                          Supprimer
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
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