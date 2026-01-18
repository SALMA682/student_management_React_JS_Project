// EtudiantsTable Component - Fixed syntax
import * as React from 'react';
import { useState, useEffect } from 'react';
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
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import Modal from './Modal';
import { authFetch } from '../utils/api';

function EtudiantsTable() {
  const [students, setStudents] = useState([]);
  const [gradesData, setGradesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const rowsPerPage = 10;
  const navigate = useNavigate();

  // ✅ Fetch data - UN SEUL useEffect
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [studentsRes, gradesRes] = await Promise.all([
          authFetch('/students'),
          authFetch('/grades')
        ]);

<<<<<<< HEAD
        if (!studentsRes.ok || !gradesRes.ok) {
          throw new Error('Erreur lors du chargement des données');
        }
=======
        if (!studentsRes.ok || !gradesRes.ok) throw new Error('Erreur lors du chargement des données');
>>>>>>> e6437af (Redirecting each user to his personnal space and dashboards)

        const studentsData = await studentsRes.json();
        const gradesDataResult = await gradesRes.json();

<<<<<<< HEAD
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

=======
        console.log('📊 Données étudiants reçues:', studentsData);
        console.log('📸 Photos des étudiants:', studentsData.map(s => ({
          name: `${s.firstname} ${s.lastname}`,
          photo: s.photo
        })));

        setStudents(Array.isArray(studentsData) ? studentsData : []);
        setGradesData(Array.isArray(gradesDataResult) ? gradesDataResult : []);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ✅ Get Student Courses with Professor
  const getStudentCourses = () => {
    if (!selectedStudent) return [];
    return gradesData
      .filter(row => row.student && row.student._id === selectedStudent._id)
      .map(row => ({
        course: row.course.name,
        grade: row.grade,
        date: row.date,
        professor: row.course.professor
      }))
      .sort((a, b) => a.course.localeCompare(b.course));
  };

  // ✅ Map & filter students
>>>>>>> e6437af (Redirecting each user to his personnal space and dashboards)
  const mappedStudents = students
    .map(s => ({
      _id: s._id || s.id,
      id: s.id || s._id || '',
      firstname: s.firstname || s.firstName || '',
      lastname: s.lastname || s.lastName || '',
    }))
    .filter(s => s.firstname && s.lastname);

<<<<<<< HEAD
  // Fonction de tri
  const handleSort = (key) => {
    setSortConfig((prev) => ({
=======
  // ✅ Sorting
  const handleSort = key => {
    setSortConfig(prev => ({
>>>>>>> e6437af (Redirecting each user to his personnal space and dashboards)
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const SortIcon = ({ column }) => {
    if (sortConfig.key !== column) {
      return <ArrowUpwardIcon style={{ opacity: 0.3, fontSize: 18, marginLeft: 4 }} />;
    }
    return sortConfig.direction === 'asc'
      ? <ArrowUpwardIcon style={{ fontSize: 18, color: '#61dafb', marginLeft: 4 }} />
      : <ArrowDownwardIcon style={{ fontSize: 18, color: '#61dafb', marginLeft: 4 }} />;
  };

  // Données triées
  const sortedData = React.useMemo(() => {
    let sortableData = [...mappedStudents];
    if (sortConfig.key) {
      sortableData.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableData;
  }, [mappedStudents, sortConfig]);

  // Données filtrées
  const filteredData = sortedData.filter(student => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (student.id && student.id.toString().includes(searchLower)) ||
      (student.firstname && student.firstname.toLowerCase().includes(searchLower)) ||
      (student.lastname && student.lastname.toLowerCase().includes(searchLower))
    );
  });

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

<<<<<<< HEAD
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

=======
  const handlePageChange = (event, value) => setCurrentPage(value);

  // ✅ Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // ✅ Modal handlers
  const handleOpenModal = student => {
    console.log('🔍 Étudiant sélectionné:', student);
    setSelectedStudent(student);
    setModalOpen(true);
  };

>>>>>>> e6437af (Redirecting each user to his personnal space and dashboards)
  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedStudent(null);
  };

<<<<<<< HEAD
  const handleEdit = (student) => {
    navigate('/ajouter-etudiant', { state: { student } });
  };
=======
  // ✅ Actions
  const handleEdit = student => navigate('/ajouter-etudiant', { state: { student } });
>>>>>>> e6437af (Redirecting each user to his personnal space and dashboards)

  const handleDelete = async (studentId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet étudiant ?')) {
      try {
        const response = await authFetch(`/students/${studentId}`, {
          method: 'DELETE',
          mode: 'cors',
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          const studentsRes = await authFetch('/students');
          const studentsData = await studentsRes.json();
          setStudents(Array.isArray(studentsData) ? studentsData : []);
          alert('Étudiant supprimé avec succès!');
        } else {
<<<<<<< HEAD
          const errorText = await response.text();
          console.error('🔴 Erreur:', errorText);
          alert('Erreur: ' + errorText);
=======
          const text = await response.text();
          alert('Erreur : ' + text);
>>>>>>> e6437af (Redirecting each user to his personnal space and dashboards)
        }
      } catch (error) {
        console.error('🔴 Erreur catch:', error);
        alert('Erreur de connexion: ' + error.message);
      }
    }
  };

<<<<<<< HEAD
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

=======
  // ✅ RENDER
>>>>>>> e6437af (Redirecting each user to his personnal space and dashboards)
  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px' }}>
      {/* Barre de recherche */}
      <TextField
        fullWidth
        variant="outlined"
        placeholder="Rechercher par ID, prénom ou nom..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        disabled={loading}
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

      {/* Bouton Ajouter Étudiant */}
      <div style={{ marginBottom: '20px', textAlign: 'right' }}>
        <Button
          variant="contained"
          onClick={() => navigate('/ajouter-etudiant')}
          sx={{
            backgroundColor: '#61dafb',
            color: '#000',
            fontWeight: 'bold',
            padding: '10px 24px',
            '&:hover': { backgroundColor: '#4aa8cc' },
          }}
        >
          Ajouter Étudiant
        </Button>
      </div>

      {error && (
        <Alert severity="error" style={{ marginBottom: '20px' }}>
          Erreur de chargement: {error}
        </Alert>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <CircularProgress sx={{ color: '#61dafb' }} />
          <p style={{ color: '#888', marginTop: '10px' }}>Chargement des étudiants...</p>
        </div>
      ) : (
        <>
          <TableContainer component={Paper} sx={{ backgroundColor: '#2d2d2d', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ borderBottom: '2px solid #444' }}>
                  <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>
                    Photo
                  </TableCell>
                  <TableCell
                    align="center"
                    onClick={() => handleSort('id')}
                    sx={{
                      color: '#61dafb',
                      fontWeight: 'bold',
                      fontSize: '1.1rem',
                      cursor: 'pointer',
                      userSelect: 'none',
                      '&:hover': { backgroundColor: '#383838' }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      ID <SortIcon column="id" />
                    </div>
                  </TableCell>
                  <TableCell
                    align="center"
                    onClick={() => handleSort('firstname')}
                    sx={{
                      color: '#61dafb',
                      fontWeight: 'bold',
                      fontSize: '1.1rem',
                      cursor: 'pointer',
                      userSelect: 'none',
                      '&:hover': { backgroundColor: '#383838' }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      Prénom <SortIcon column="firstname" />
                    </div>
                  </TableCell>
                  <TableCell
                    align="center"
                    onClick={() => handleSort('lastname')}
                    sx={{
                      color: '#61dafb',
                      fontWeight: 'bold',
                      fontSize: '1.1rem',
                      cursor: 'pointer',
                      userSelect: 'none',
                      '&:hover': { backgroundColor: '#383838' }
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      Nom <SortIcon column="lastname" />
                    </div>
                  </TableCell>
                  <TableCell align="center" sx={{ color: '#61dafb', fontWeight: 'bold', fontSize: '1.1rem' }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: 'center', color: '#888', padding: '40px', fontSize: '1.1rem' }}>
                      Aucun résultat trouvé
                    </TableCell>
                  </TableRow>
                ) : (
<<<<<<< HEAD
                  paginatedData.map((student) => (
                    <TableRow
                      key={student._id}
                      sx={{
                        borderBottom: '1px solid #444',
                        '&:hover': { backgroundColor: '#383838' }
                      }}
                    >
                      <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                        {student.id}
                      </TableCell>
                      <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                        {student.firstname}
                      </TableCell>
                      <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>
                        {student.lastname}
                      </TableCell>
                      <TableCell align="center">
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                          <Button
                            variant="contained"
                            size="medium"
                            onClick={() => handleOpenModal(student)}
                            sx={{
                              backgroundColor: '#61dafb',
                              color: '#000',
                              fontWeight: 'bold',
                              textTransform: 'uppercase',
                              '&:hover': { backgroundColor: '#4aa8cc' },
                            }}
                          >
                            Détails
                          </Button>
                          <Button
                            variant="outlined"
                            size="medium"
                            onClick={() => {
                              window.open(`${window.location.protocol}//${window.location.hostname}:8010/api/statistics/student-report/${student._id}`, '_blank');
                            }}
                            sx={{
                              borderColor: '#4caf50',
                              color: '#4caf50',
                              fontWeight: 'bold',
                              textTransform: 'capitalize',
                              '&:hover': {
                                borderColor: '#388e3c',
                                backgroundColor: 'rgba(76, 175, 80, 0.1)'
                              },
                            }}
                          >
                            Bulletin
                          </Button>
                          <Button
                            variant="outlined"
                            size="medium"
                            onClick={() => handleEdit(student)}
                            sx={{
                              borderColor: '#61dafb',
                              color: '#61dafb',
                              fontWeight: 'bold',
                              textTransform: 'capitalize',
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
                            size="medium"
                            onClick={() => handleDelete(student._id || student.id)}
                            sx={{
                              borderColor: '#ff5252',
                              color: '#ff5252',
                              fontWeight: 'bold',
                              textTransform: 'capitalize',
                              '&:hover': {
                                borderColor: '#d32f2f',
                                backgroundColor: 'rgba(255, 82, 82, 0.1)'
                              },
                            }}
                          >
                            Supprimer
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
=======
                  paginatedData.map((student) => {
                    const photoUrl = student.photo ? `http://localhost:8010${student.photo}` : null;
                    return (
                      <TableRow key={student._id} sx={{ borderBottom: '1px solid #444', '&:hover': { backgroundColor: '#383838' } }}>
                        <TableCell align="center">
                          {student.photo ? (
                            <img
                              src={photoUrl}
                              alt={`${student.firstname} ${student.lastname}`}
                              style={{
                                width: '50px',
                                height: '50px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '2px solid #61dafb',
                                display: 'block',
                                margin: '0 auto'
                              }}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <Avatar
                            sx={{
                              width: 50,
                              height: 50,
                              margin: '0 auto',
                              border: '2px solid #61dafb',
                              display: student.photo ? 'none' : 'flex',
                              backgroundColor: '#61dafb',
                              color: '#000',
                              fontWeight: 'bold'
                            }}
                          >
                            {student.firstname && student.lastname ? `${student.firstname[0]}${student.lastname[0]}` : '?'}
                          </Avatar>
                        </TableCell>
                        <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>{student.id}</TableCell>
                        <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>{student.firstname}</TableCell>
                        <TableCell align="center" sx={{ color: '#e0e0e0', fontSize: '1rem' }}>{student.lastname}</TableCell>
                        <TableCell align="center">
                          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <Button variant="contained" size="medium" onClick={() => handleOpenModal(student)} sx={{ backgroundColor: '#61dafb', color: '#000', fontWeight: 'bold', textTransform: 'uppercase', '&:hover': { backgroundColor: '#4aa8cc' } }}>
                              Détails
                            </Button>
                            <Button variant="outlined" size="medium" onClick={() => window.open(`${window.location.protocol}//${window.location.hostname}:8010/api/statistics/student-report/${student._id}`, '_blank')} sx={{ borderColor: '#4caf50', color: '#4caf50', fontWeight: 'bold', textTransform: 'capitalize', '&:hover': { borderColor: '#388e3c', backgroundColor: 'rgba(76, 175, 80, 0.1)' } }}>
                              Bulletin
                            </Button>
                            <Button variant="outlined" size="medium" onClick={() => handleEdit(student)} sx={{ borderColor: '#61dafb', color: '#61dafb', fontWeight: 'bold', textTransform: 'capitalize', '&:hover': { borderColor: '#4aa8cc', backgroundColor: 'rgba(97, 218, 251, 0.1)' } }}>
                              Modifier
                            </Button>
                            <Button variant="outlined" size="medium" onClick={() => handleDelete(student._id || student.id)} sx={{ borderColor: '#ff5252', color: '#ff5252', fontWeight: 'bold', textTransform: 'capitalize', '&:hover': { borderColor: '#d32f2f', backgroundColor: 'rgba(255, 82, 82, 0.1)' } }}>
                              Supprimer
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
>>>>>>> e6437af (Redirecting each user to his personnal space and dashboards)
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Modal
            open={modalOpen}
            onClose={handleCloseModal}
<<<<<<< HEAD
            title={
              selectedStudent
                ? `Matières de ${selectedStudent.firstname} ${selectedStudent.lastname}`
                : 'Détails'
            }
            data={getStudentCourses()}
=======
            title={selectedStudent ? `Détails de ${selectedStudent.firstname} ${selectedStudent.lastname}` : 'Détails'}
            data={getStudentCourses()}
            studentData={selectedStudent}
>>>>>>> e6437af (Redirecting each user to his personnal space and dashboards)
            columns={[
              { key: 'course', label: 'Matière' },
              { key: 'grade', label: 'Note' },
              { key: 'date', label: 'Date' },
            ]}
          />

          {filteredData.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px' }}>
<<<<<<< HEAD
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
=======
              <Pagination count={totalPages} page={currentPage} onChange={handlePageChange} sx={{ '& .MuiPaginationItem-root': { color: '#61dafb' }, '& .Mui-selected': { backgroundColor: '#61dafb !important', color: '#000' } }} size="large" />
>>>>>>> e6437af (Redirecting each user to his personnal space and dashboards)
            </div>
          )}

          <p style={{ textAlign: 'center', color: '#888', marginTop: '20px', fontSize: '0.95rem' }}>
            Affichage de {startIndex + 1} à {Math.min(startIndex + rowsPerPage, filteredData.length)} sur{' '}
            {filteredData.length} résultat(s)
          </p>
        </>
      )}
    </div>
  );
}

export default EtudiantsTable;