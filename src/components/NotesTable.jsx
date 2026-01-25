import * as React from 'react';
import { useState } from 'react';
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
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import Modal from './Modal';
import AddNoteModal from './AddNoteModal';
import EditNoteModal from './EditNoteModal';
import { authFetch } from '../utils/api';
import { useAuth } from '../context/AuthContext';

function NotesTable() {
  const { user } = useAuth();
  const isStudent = user?.role === 'STUDENT';

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [editNoteOpen, setEditNoteOpen] = useState(false);
  const [noteToEdit, setNoteToEdit] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [notesData, setNotesData] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [addNoteOpen, setAddNoteOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const rowsPerPage = 10;

  // Chargement initial des données
  React.useEffect(() => {
    const fetchData = async () => {
      document.title = "Gestion des Notes - Student Management";
      try {
        setLoading(true);
        const [gradesRes, studentsRes, coursesRes] = await Promise.all([
          authFetch('/grades'),
          authFetch('/students'),
          authFetch('/courses')
        ]);

        if (!gradesRes.ok || !studentsRes.ok || !coursesRes.ok) {
          throw new Error('Erreur lors du chargement des données');
        }

        const grades = await gradesRes.json();
        const studentsData = await studentsRes.json();
        const coursesData = await coursesRes.json();

        setNotesData(Array.isArray(grades) ? grades : []);
        setStudents(Array.isArray(studentsData) ? studentsData : []);
        setCourses(Array.isArray(coursesData) ? coursesData : []);
        setError(null);
      } catch (err) {
        console.error('Error loading data:', err);
        setError(err.message || 'Erreur lors du chargement des données');
        setNotesData([]);
        setStudents([]);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Données triées
  const sortedData = React.useMemo(() => {
    let sortableData = [...notesData];
    if (sortConfig.key) {
      sortableData.sort((a, b) => {
        let aValue, bValue;

        if (sortConfig.key === 'course') {
          aValue = (a.course?.name || a.course || '').toLowerCase();
          bValue = (b.course?.name || b.course || '').toLowerCase();
        } else if (sortConfig.key === 'student') {
          aValue = `${a.student?.firstname || a.student?.firstName || ''} ${a.student?.lastname || a.student?.lastName || ''}`.toLowerCase();
          bValue = `${b.student?.firstname || b.student?.firstName || ''} ${b.student?.lastname || b.student?.lastName || ''}`.toLowerCase();
        } else if (sortConfig.key === 'studentId') {
          aValue = a.student?.id || 0;
          bValue = b.student?.id || 0;
        } else if (sortConfig.key === 'date') {
          aValue = new Date(a.date || 0).getTime();
          bValue = new Date(b.date || 0).getTime();
        } else if (sortConfig.key === 'grade') {
          aValue = a.grade || 0;
          bValue = b.grade || 0;
        }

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
  }, [notesData, sortConfig]);

  // Filtrage des données selon la recherche
  const filteredData = sortedData.filter(row => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (row.course?.name?.toLowerCase?.() || row.course?.toLowerCase?.() || '').includes(searchLower) ||
      (row.student?.firstName?.toLowerCase?.() || row.student?.firstname?.toLowerCase?.() || '').includes(searchLower) ||
      (row.student?.lastName?.toLowerCase?.() || row.student?.lastname?.toLowerCase?.() || '').includes(searchLower) ||
      (row.student?.id?.toString?.() || '').includes(searchLower) ||
      (row.date || '').toString().includes(searchLower) ||
      (row.grade?.toString?.() || '').includes(searchLower)
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  // Gestion du tri
  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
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
      ? <ArrowUpwardIcon sx={{ fontSize: 18, color: 'primary.main', marginLeft: 0.5 }} />
      : <ArrowDownwardIcon sx={{ fontSize: 18, color: 'primary.main', marginLeft: 0.5 }} />;
  };

  const handleOpenModal = (student) => {
    setSelectedStudent(student);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedStudent(null);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <CircularProgress />
        <p style={{ color: '#888', marginTop: '10px' }}>Chargement...</p>
      </div>
    );
  }

  if (error) {
    return <div style={{ color: '#ff5252', textAlign: 'center', marginTop: 80, fontSize: 20 }}>Erreur : {error}</div>;
  }

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', padding: 32 }}>
      {/* Barre de recherche */}
      <TextField
        fullWidth
        variant="outlined"
        placeholder="Rechercher par cours, étudiant, ID, date ou note..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{
          marginBottom: '20px',
          '& .MuiOutlinedInput-root': {
            color: 'text.primary',
            '& fieldset': { borderColor: 'primary.main', opacity: 0.3 },
            '&:hover fieldset': { borderColor: 'primary.main', opacity: 0.5 },
            '&.Mui-focused fieldset': { borderColor: 'primary.main' },
          },
          '& .MuiInputBase-input': { color: 'text.primary' },
        }}
      />

      {/* Bouton Ajouter - Masqué pour les étudiants */}
      {!isStudent && (
        <div style={{ marginBottom: '20px', textAlign: 'right' }}>
          <Button
            variant="contained"
            onClick={() => setAddNoteOpen(true)}
            sx={{
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              fontWeight: 'bold',
              padding: '10px 24px',
              '&:hover': { bgcolor: 'primary.dark' },
            }}
          >
            + Ajouter une note
          </Button>
        </div>
      )}

      {/* Tableau */}
      <TableContainer
        component={Paper}
        sx={{
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Table>
          <TableHead>
            <TableRow sx={{ borderBottom: '2px solid', borderColor: 'divider' }}>
              <TableCell
                align="center"
                onClick={() => handleSort('course')}
                sx={{
                  color: 'primary.main',
                  fontWeight: 'bold',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  userSelect: 'none',
                  '&:hover': { backgroundColor: '#383838' }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  Cours
                  <SortIcon column="course" />
                </div>
              </TableCell>
              {!isStudent && (
                <TableCell
                  align="center"
                  onClick={() => handleSort('student')}
                  sx={{
                    color: 'primary.main',
                    fontWeight: 'bold',
                    fontSize: '1.1rem',
                    cursor: 'pointer',
                    userSelect: 'none',
                    '&:hover': { backgroundColor: '#383838' }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    Étudiant
                    <SortIcon column="student" />
                  </div>
                </TableCell>
              )}
              {!isStudent && (
                <TableCell
                  align="center"
                  onClick={() => handleSort('studentId')}
                  sx={{
                    color: 'primary.main',
                    fontWeight: 'bold',
                    fontSize: '1.1rem',
                    cursor: 'pointer',
                    userSelect: 'none',
                    '&:hover': { backgroundColor: '#383838' }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    ID
                    <SortIcon column="studentId" />
                  </div>
                </TableCell>
              )}
              <TableCell
                align="center"
                onClick={() => handleSort('date')}
                sx={{
                  color: 'primary.main',
                  fontWeight: 'bold',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  userSelect: 'none',
                  '&:hover': { backgroundColor: '#383838' }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  Date
                  <SortIcon column="date" />
                </div>
              </TableCell>
              <TableCell
                align="center"
                onClick={() => handleSort('grade')}
                sx={{
                  color: 'primary.main',
                  fontWeight: 'bold',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  userSelect: 'none',
                  '&:hover': { backgroundColor: '#383838' }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  Note
                  <SortIcon column="grade" />
                </div>
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  color: 'primary.main',
                  fontWeight: 'bold',
                  fontSize: '1.1rem'
                }}
              >
                {isStudent ? 'Détails' : 'Action'}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={isStudent ? 4 : 6}
                  align="center"
                  sx={{
                    color: '#888',
                    padding: '40px',
                    fontSize: '1.1rem'
                  }}
                >
                  Aucun résultat trouvé
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row, idx) => {
                const courseName = row.course?.name || row.course || '';
                const studentFirst = row.student?.firstName || row.student?.firstname || '';
                const studentLast = row.student?.lastName || row.student?.lastname || '';
                const studentId = row.student?.id || '';

                return (
                  <TableRow
                    key={row._id || row.unique_id || idx}
                    sx={{
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      '&:hover': { bgcolor: 'action.hover' }
                    }}
                  >
                    <TableCell align="center" sx={{ color: 'text.primary' }}>
                      {courseName}
                    </TableCell>
                    {!isStudent && (
                      <TableCell align="center" sx={{ color: 'text.primary' }}>
                        {studentFirst} {studentLast}
                      </TableCell>
                    )}
                    {!isStudent && (
                      <TableCell align="center" sx={{ color: 'text.primary' }}>
                        {studentId}
                      </TableCell>
                    )}
                    <TableCell align="center" sx={{ color: 'text.primary' }}>
                      {row.date ? new Date(row.date).toLocaleDateString('fr-FR') : ''}
                    </TableCell>
                    <TableCell align="center" sx={{ color: 'text.primary' }}>
                      {row.grade ?? ''}
                    </TableCell>
                    <TableCell align="center">
                      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Button
                          variant="contained"
                          size="medium"
                          onClick={() => handleOpenModal(row.student)}
                          sx={{
                            bgcolor: 'primary.main',
                            color: 'primary.contrastText',
                            fontWeight: 'bold',
                            '&:hover': { bgcolor: 'primary.dark' }
                          }}
                        >
                          Détails
                        </Button>
                        {!isStudent && (
                          <>
                            <Button
                              variant="outlined"
                              size="medium"
                              onClick={() => {
                                setNoteToEdit(row);
                                setEditNoteOpen(true);
                              }}
                              sx={{
                                borderColor: 'primary.main',
                                color: 'primary.main',
                                fontWeight: 'bold',
                                '&:hover': {
                                  borderColor: 'primary.dark',
                                  backgroundColor: 'action.hover'
                                },
                              }}
                            >
                              Modifier
                            </Button>
                            <Button
                              variant="outlined"
                              size="medium"
                              onClick={() => {
                                setNoteToDelete(row);
                                setDeleteDialogOpen(true);
                              }}
                              sx={{
                                borderColor: 'error.main',
                                color: 'error.main',
                                fontWeight: 'bold',
                                '&:hover': {
                                  borderColor: 'error.dark',
                                  backgroundColor: 'action.hover'
                                },
                              }}
                            >
                              Supprimer
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialog de confirmation suppression */}
      {deleteDialogOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{ background: '#2d2d2d', padding: 32, borderRadius: 12, minWidth: 320, boxShadow: '0 4px 16px rgba(0,0,0,0.5)', border: '1px solid #444' }}>
            <h3 style={{ color: '#ff5252', marginBottom: 16 }}>Confirmer la suppression</h3>
            <p style={{ color: '#e0e0e0' }}>Voulez-vous vraiment supprimer cette note ?</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16, marginTop: 24 }}>
              <Button
                onClick={() => setDeleteDialogOpen(false)}
                sx={{
                  color: 'primary.main',
                  fontWeight: 'bold',
                  '&:hover': { backgroundColor: 'rgba(97, 218, 251, 0.1)' }
                }}
              >
                Annuler
              </Button>
              <Button
                onClick={async () => {
                  if (!noteToDelete) return;
                  try {
                    await fetch(`http://localhost:8010/api/grades/${noteToDelete._id || noteToDelete.id}`, {
                      method: 'DELETE',
                    });
                    setDeleteDialogOpen(false);
                    setNoteToDelete(null);
                    const res = await fetch('http://localhost:8010/api/grades');
                    const data = await res.json();
                    setNotesData(data);
                  } catch (err) {
                    alert('Erreur lors de la suppression');
                  }
                }}
                sx={{
                  background: '#ff5252',
                  color: '#fff',
                  fontWeight: 'bold',
                  px: 3,
                  '&:hover': { background: '#d32f2f' }
                }}
              >
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      {filteredData.length > 0 && (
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
      )}

      <p style={{ textAlign: 'center', color: '#888', marginTop: '20px', fontSize: '0.95rem' }}>
        Affichage de {startIndex + 1} à {Math.min(startIndex + rowsPerPage, filteredData.length)} sur {filteredData.length} résultat(s)
      </p>

      {/* Modal détails */}
      <Modal
        open={modalOpen}
        onClose={handleCloseModal}
        title={selectedStudent ? `Matières de ${selectedStudent.firstName || selectedStudent.firstname} ${selectedStudent.lastName || selectedStudent.lastname}` : 'Détails'}
        data={notesData.filter(row => row.student && (row.student._id === selectedStudent?._id || row.student.id === selectedStudent?.id)).map(row => ({
          ...row,
          course: row.course?.name || row.course,
        }))}
        columns={[
          { key: 'course', label: 'Matière' },
          { key: 'grade', label: 'Note' },
          { key: 'date', label: 'Date' }
        ]}
      />

      {/* Modals */}
      <EditNoteModal
        open={editNoteOpen}
        onClose={() => setEditNoteOpen(false)}
        onEdited={async () => {
          setEditNoteOpen(false);
          const res = await fetch('http://localhost:8010/api/grades');
          const data = await res.json();
          setNotesData(data);
        }}
        students={students}
        courses={courses}
        note={noteToEdit}
      />

      <AddNoteModal
        open={addNoteOpen}
        onClose={() => setAddNoteOpen(false)}
        onAdded={async () => {
          setAddNoteOpen(false);
          const res = await fetch('http://localhost:8010/api/grades');
          const data = await res.json();
          setNotesData(data);
        }}
        students={students}
        courses={courses}
      />
    </div>
  );
}

export default NotesTable;