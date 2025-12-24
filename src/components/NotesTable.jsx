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
  const [deleteNoteModalOpen, setDeleteNoteModalOpen] = useState(false);
  const [studentForDelete, setStudentForDelete] = useState(null);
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

  // Filtrage des données selon la recherche
  const searchLower = searchTerm.toLowerCase();
  const filteredData = notesData.filter(row =>
    (row.course?.name?.toLowerCase?.() || row.course?.toLowerCase?.() || '').includes(searchLower) ||
    (row.student?.firstName?.toLowerCase?.() || row.student?.firstname?.toLowerCase?.() || '').includes(searchLower) ||
    (row.student?.lastName?.toLowerCase?.() || row.student?.lastname?.toLowerCase?.() || '').includes(searchLower) ||
    (row.student?.id?.toString?.() || '').includes(searchLower) ||
    (row.date || '').toString().includes(searchLower) ||
    (row.grade?.toString?.() || '').includes(searchLower)
  );

  // Chargement initial des données
  React.useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch('http://localhost:8010/api/grades').then(res => res.json()),
      fetch('http://localhost:8010/api/students').then(res => res.json()),
      fetch('http://localhost:8010/api/courses').then(res => res.json())
    ])
      .then(([grades, students, courses]) => {
        setNotesData(grades);
        setStudents(students);
        setCourses(courses);
        setLoading(false);
      })
      .catch((err) => {
        setError('Erreur lors du chargement des données');
        setLoading(false);
      });
  }, []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const rowsPerPage = 10;

  // ...existing code...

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
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => {
                            setNoteToDelete(row);
                            setDeleteDialogOpen(true);
                          }}
                          sx={{
                            backgroundColor: '#ff5252',
                            color: '#fff',
                            fontWeight: 600,
                            borderRadius: 2,
                            textTransform: 'none',
                            fontSize: 14,
                            '&:hover': { backgroundColor: '#d32f2f' },
                          }}
                        >
                          Supprimer
                        </Button>
                            {/* Dialog de confirmation suppression */}
                            {deleteDialogOpen && (
                              <div style={{
                                position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                                background: 'rgba(0,0,0,0.4)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center'
                              }}>
                                <div style={{ background: '#222', padding: 32, borderRadius: 12, minWidth: 320, boxShadow: '0 2px 16px #0008', color: '#fff' }}>
                                  <h3 style={{ color: '#ff5252', marginBottom: 16 }}>Confirmer la suppression</h3>
                                  <p>Voulez-vous vraiment supprimer cette note ?</p>
                                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 16, marginTop: 24 }}>
                                    <Button onClick={() => setDeleteDialogOpen(false)} sx={{ color: '#61dafb', fontWeight: 600 }}>Annuler</Button>
                                    <Button
                                      onClick={async () => {
                                        if (!noteToDelete) return;
                                        await fetch(`http://localhost:8010/api/grades/${noteToDelete._id || noteToDelete.id}`, {
                                          method: 'DELETE',
                                        });
                                        setDeleteDialogOpen(false);
                                        setNoteToDelete(null);
                                        // Recharge les notes après suppression
                                        fetch('http://localhost:8010/api/grades')
                                          .then(res => res.json())
                                          .then(data => setNotesData(data));
                                      }}
                                      sx={{ background: '#ff5252', color: '#fff', fontWeight: 600, borderRadius: 2, px: 3, '&:hover': { background: '#d32f2f' } }}
                                    >
                                      Supprimer
                                    </Button>
                                  </div>
                                </div>
                              </div>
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
        data={notesData.filter(row => row.student && (row.student._id === selectedStudent?._id || row.student.id === selectedStudent?.id)).map(row => ({
          ...row,
          course: row.course?.name || row.course,
        }))}
        columns={[
          { key: 'course', label: 'Matière' },
          { key: 'grade', label: 'Note' },
          { key: 'date', label: 'Date' }
        ]}
        onDeleteNote={async (row) => {
          const noteId = row._id || row.id;
          if (!noteId) {
            alert("Impossible de trouver l'identifiant de la note à supprimer.");
            return;
          }
          try {
            const response = await fetch(`http://localhost:8010/api/grades/${noteId}`, {
              method: 'DELETE',
            });
            if (!response.ok) {
              const data = await response.json();
              alert(data.message || "Erreur lors de la suppression.");
              return;
            }
            await fetch('http://localhost:8010/api/grades')
              .then(res => res.json())
              .then(data => setNotesData(data));
            handleCloseModal();
          } catch (err) {
            alert("Erreur réseau lors de la suppression.");
          }
        }}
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