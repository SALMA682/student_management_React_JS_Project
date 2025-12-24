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
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import Modal from './Modal';
import AddNoteModal from './AddNoteModal';
import EditNoteModal from './EditNoteModal';

function NotesTable() {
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

  // Chargement des données depuis l'API
  React.useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setError(null);
      try {
        const [gradesRes, studentsRes, coursesRes] = await Promise.all([
          fetch('http://localhost:8010/api/grades'),
          fetch('http://localhost:8010/api/students'),
          fetch('http://localhost:8010/api/courses'),
        ]);
        if (!gradesRes.ok || !studentsRes.ok || !coursesRes.ok) throw new Error('Erreur lors du chargement des données');
        const gradesData = await gradesRes.json();
        const studentsData = await studentsRes.json();
        const coursesData = await coursesRes.json();
        setNotesData(gradesData);
        setStudents(studentsData);
        setCourses(coursesData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Fonction de tri
  const sortedData = React.useMemo(() => {
    let sortableData = [...notesData];
    if (sortConfig.key) {
      sortableData.sort((a, b) => {
        let aValue = sortConfig.key === 'student' 
          ? `${a.student?.firstName || a.student?.firstname || ''} ${a.student?.lastName || a.student?.lastname || ''}`
          : sortConfig.key === 'studentId'
          ? a.student?.id
          : a[sortConfig.key];
        let bValue = sortConfig.key === 'student'
          ? `${b.student?.firstName || b.student?.firstname || ''} ${b.student?.lastName || b.student?.lastname || ''}`
          : sortConfig.key === 'studentId'
          ? b.student?.id
          : b[sortConfig.key];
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
  }, [sortConfig, notesData]);

  // Fonction de recherche
  const filteredData = sortedData.filter((row) => {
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
    setSortConfig((prevConfig) => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Gestion de la pagination
  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

  // Reset la page lors d'une recherche
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) return <ArrowUpwardIcon style={{ opacity: 0.3, fontSize: 18 }} />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUpwardIcon style={{ fontSize: 18, color: '#61dafb' }} />
      : <ArrowDownwardIcon style={{ fontSize: 18, color: '#61dafb' }} />;
  };

  const handleOpenModal = (student) => {
    setSelectedStudent(student);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedStudent(null);
  };

  const getStudentCourses = () => {
    if (!selectedStudent) return [];
    return notesData
      .filter(row => row.student && (row.student._id === selectedStudent._id || row.student.id === selectedStudent.id))
      .map(row => ({
        course: row.course?.name || row.course,
        grade: row.grade,
        date: row.date
      }));
  };

  if (loading) {
    return <div style={{ color: '#61dafb', textAlign: 'center', marginTop: 80, fontSize: 24 }}>Chargement...</div>;
  }
  if (error) {
    return <div style={{ color: '#ff5252', textAlign: 'center', marginTop: 80, fontSize: 20 }}>Erreur : {error}</div>;
  }

  return (
    <div className="content-fade-in">
      {/* Bouton d'ajout */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <Button
          variant="contained"
          size="small"
          onClick={() => setAddNoteOpen(true)}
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
          + Ajouter une note
        </Button>
      </div>

      {/* Barre de recherche */}
      <div className="search-bar">
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Rechercher par cours, étudiant, ID, date ou note..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              color: '#e0e0e0',
              '& fieldset': {
                borderColor: 'rgba(97, 218, 251, 0.3)',
              },
              '&:hover fieldset': {
                borderColor: 'rgba(97, 218, 251, 0.5)',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#61dafb',
              },
            },
            '& .MuiInputBase-input': {
              color: '#e0e0e0',
            },
            '& .MuiInputBase-input::placeholder': {
              color: '#666',
              opacity: 1,
            },
          }}
        />
      </div>

      {/* Tableau */}
      <TableContainer component={Paper} sx={{ maxWidth: 1200, margin: 'auto' }}>
        <Table sx={{ minWidth: 650 }} aria-label="notes table">
          <TableHead>
            <TableRow>
              <TableCell onClick={() => handleSort('course')}>
                <div className="sortable-header">
                  Cours
                  <SortIcon column="course" />
                </div>
              </TableCell>
              <TableCell onClick={() => handleSort('student')}>
                <div className="sortable-header">
                  Étudiant
                  <SortIcon column="student" />
                </div>
              </TableCell>
              <TableCell onClick={() => handleSort('studentId')}>
                <div className="sortable-header">
                  ID
                  <SortIcon column="studentId" />
                </div>
              </TableCell>
              <TableCell onClick={() => handleSort('date')}>
                <div className="sortable-header">
                  Date
                  <SortIcon column="date" />
                </div>
              </TableCell>
              <TableCell align="right">
                Note
              </TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="no-results">
                  Aucun résultat trouvé
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row, idx) => {
                // Sécurisation des accès aux propriétés
                const courseName = row.course?.name || row.course || '';
                const studentFirst = row.student?.firstName || row.student?.firstname || '';
                const studentLast = row.student?.lastName || row.student?.lastname || '';
                const studentId = row.student?.id || '';
                return (
                  <TableRow key={row._id || row.unique_id || idx}>
                    <TableCell component="th" scope="row">
                      {courseName}
                    </TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {studentFirst} {studentLast}
                        <Button
                          variant="text"
                          size="small"
                          onClick={() => handleOpenModal(row.student)}
                          sx={{
                            color: '#61dafb',
                            minWidth: '30px',
                            padding: '2px',
                            '&:hover': {
                              backgroundColor: 'rgba(97, 218, 251, 0.1)'
                            }
                          }}
                        >
                          📋
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>{studentId}</TableCell>
                    <TableCell>{row.date || ''}</TableCell>
                    <TableCell align="right">{row.grade ?? ''}</TableCell>
                    <TableCell>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => handleOpenModal(row.student)}
                          sx={{
                            backgroundColor: '#61dafb',
                            color: '#000',
                            '&:hover': {
                              backgroundColor: '#4aa8cc'
                            }
                          }}
                        >
                          Détails
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => {
                            setNoteToEdit(row);
                            setEditNoteOpen(true);
                          }}
                          sx={{
                            backgroundColor: '#ffa726',
                            color: '#222',
                            fontWeight: 600,
                            borderRadius: 2,
                            textTransform: 'none',
                            fontSize: 14,
                            '&:hover': { backgroundColor: '#ff9800' },
                          }}
                        >
                          Modifier
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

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

      {/* Statistiques */}
      <p style={{ textAlign: 'center', color: '#888', marginTop: '20px', fontSize: '14px' }}>
        Affichage de {startIndex + 1} à {Math.min(startIndex + rowsPerPage, filteredData.length)} sur {filteredData.length} résultat(s)
      </p>

      {/* Modal détails */}
      <Modal
        open={modalOpen}
        onClose={handleCloseModal}
        title={selectedStudent ? `Matières de ${selectedStudent.firstName || selectedStudent.firstname} ${selectedStudent.lastName || selectedStudent.lastname}` : 'Détails'}
        data={getStudentCourses()}
        columns={[
          { key: 'course', label: 'Matière' },
          { key: 'grade', label: 'Note' },
          { key: 'date', label: 'Date' }
        ]}
      />

      {/* Modal ajout note */}
            {/* Modal édition note */}
            <EditNoteModal
              open={editNoteOpen}
              onClose={() => setEditNoteOpen(false)}
              onEdited={() => {
                setEditNoteOpen(false);
                fetch('http://localhost:8010/api/grades')
                  .then(res => res.json())
                  .then(data => setNotesData(data));
              }}
              students={students}
              courses={courses}
              note={noteToEdit}
            />
      <AddNoteModal
        open={addNoteOpen}
        onClose={() => setAddNoteOpen(false)}
        onAdded={() => {
          setAddNoteOpen(false);
          // Recharge les notes après ajout
          fetch('http://localhost:8010/api/grades')
            .then(res => res.json())
            .then(data => setNotesData(data));
        }}
        students={students}
        courses={courses}
      />
    </div>
  );
}

export default NotesTable;