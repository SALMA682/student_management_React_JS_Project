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
  const [matiereToDelete, setMatiereToDelete] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
      const handleDeleteClick = (course) => {
        setMatiereToDelete(course);
        setDeleteDialogOpen(true);
      };

      const handleConfirmDelete = async () => {
        if (!matiereToDelete) return;
        try {
          const res = await fetch(`http://localhost:8010/api/courses/${matiereToDelete._id || matiereToDelete.id}`, {
            method: 'DELETE',
          });
          if (!res.ok) throw new Error('Erreur lors de la suppression');
          setCoursesList(prev => prev.filter(c => (c._id || c.id) !== (matiereToDelete._id || matiereToDelete.id)));
        } catch (err) {
          alert('Erreur lors de la suppression');
        } finally {
          setDeleteDialogOpen(false);
          setMatiereToDelete(null);
        }
      };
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
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
    const [courseNotes, setCourseNotes] = useState([]);
    const [notesLoading, setNotesLoading] = useState(false);
    const [notesError, setNotesError] = useState(null);

  const rowsPerPage = 10;

  const [coursesList, setCoursesList] = useState([]);
  const [gradesList, setGradesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  // Calcule le nombre de notes et la moyenne pour chaque matière
  const coursesWithStats = React.useMemo(() => {
    return coursesList.map(course => {
      // g.course peut être un objet ou une string selon la source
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

  // Version simple supprimée, on garde la version async plus bas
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

  // Version simple supprimée, on garde la version complète plus bas
    const handleCloseModal = () => {
      setModalOpen(false);
      setSelectedCourse(null);
      setCourseNotes([]);
      setNotesError(null);
    };

  // Version simple supprimée, on garde la version complète plus bas
    const getCourseStudents = () => {
      // On suppose que chaque note a student, grade, date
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
      <div style={{ maxWidth: 900, margin: 'auto', padding: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h2>Liste des matières</h2>
        <Button
          variant="contained"
          size="small"
          onClick={() => setAddModalOpen(true)}
          sx={{
            backgroundColor: '#61dafb',
            color: '#000',
            fontWeight: 600,
            borderRadius: 2,
            boxShadow: '0 2px 8px #2222',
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
      />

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
            { key: 'grade', label: 'Note' },
            { key: 'date', label: 'Date' },
          ]}
        />
        {notesLoading && (
          <div style={{ textAlign: 'center', color: '#61dafb', marginTop: 16 }}>Chargement des notes...</div>
        )}
        {notesError && (
          <div style={{ textAlign: 'center', color: '#ff5252', marginTop: 16 }}>{notesError}</div>
        )}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {loading ? (
        <p>Chargement...</p>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell onClick={() => handleSort('name')}>
                  Matière <SortIcon column="name" />
                </TableCell>
                <TableCell align="right" onClick={() => handleSort('count')}>
                  Nombre de notes <SortIcon column="count" />
                </TableCell>
                <TableCell align="right" onClick={() => handleSort('average')}>
                  Moyenne <SortIcon column="average" />
                </TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedData.map((course, index) => (
                <TableRow key={index}>
                  <TableCell>{course.name}</TableCell>
                  <TableCell align="right">{course.count}</TableCell>
                  <TableCell align="right">{course.average}</TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => handleOpenModal(course)}
                      sx={{
                        backgroundColor: '#61dafb',
                        color: '#000',
                        fontWeight: 600,
                        borderRadius: 2,
                        boxShadow: '0 2px 8px #2222',
                        textTransform: 'none',
                        fontSize: 16,
                        marginRight: 1,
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
                        fontWeight: 600,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontSize: 16,
                        marginRight: 1,
                        '&:hover': { borderColor: '#4aa8cc', color: '#4aa8cc' },
                      }}
                    >
                      Modifier
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      color="error"
                      onClick={async () => {
                        if (!course._id && !course.id) return;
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
                      }}
                      sx={{
                        borderColor: '#ff5252',
                        color: '#ff5252',
                        fontWeight: 600,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontSize: 16,
                        marginLeft: 1,
                        '&:hover': { borderColor: '#ff7b7b', color: '#ff7b7b' },
                      }}
                    >
                      Supprimer
                    </Button>
                        <Snackbar open={snackbarOpen} autoHideDuration={2500} onClose={() => setSnackbarOpen(false)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
                          <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} sx={{ width: '100%' }}>
                            {snackbarMsg}
                          </Alert>
                        </Snackbar>
                  </TableCell>
                </TableRow>
              ))}

      <EditMatiereModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        matiere={matiereToEdit}
        onEdited={handleMatiereEdited}
      />
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Pagination
        count={totalPages}
        page={currentPage}
        onChange={handlePageChange}
        sx={{ marginTop: 3 }}
      />

      <Modal
        open={modalOpen}
        onClose={handleCloseModal}
        title={selectedCourse ? `Notes de ${selectedCourse.name}` : 'Détails'}
        data={getCourseStudents()}
        columns={[
          { key: 'student', label: 'Étudiant' },
          { key: 'id', label: 'ID' },
          { key: 'grade', label: 'Note' },
          { key: 'date', label: 'Date' },
        ]}
      />
    </div>
  </>
)}

export default MatieresTable;
