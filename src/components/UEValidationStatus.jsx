import { useState, useEffect } from 'react';
import './UEValidationStatus.css';

function UEValidationStatus() {
  const [students, setStudents] = useState([]);
  const [ues, setUes] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [validations, setValidations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Récupérer les étudiants et les UEs
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentsRes, uesRes] = await Promise.all([
          fetch('http://localhost:8010/api/students'),
          fetch('http://localhost:8010/api/ues'),
        ]);

        const studentsData = await studentsRes.json();
        const uesData = await uesRes.json();

        setStudents(studentsData);
        setUes(uesData);
      } catch (err) {
        setError('Erreur lors du chargement des données');
        console.error(err);
      }
    };

    fetchData();
  }, []);

  // Charger les validations quand l'étudiant change
  const handleStudentSelect = async (student) => {
    setSelectedStudent(student);
    setLoading(true);
    try {
      // Charger les validations de l'étudiant pour toutes les UEs
      const validationPromises = ues.map(ue =>
        fetch('http://localhost:8010/api/validate-ue', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            studentId: student._id,
            ueId: ue._id,
          }),
        })
        .then(res => res.ok ? res.json() : null)
      );

      const results = await Promise.all(validationPromises);
      setValidations(results.filter(r => r !== null).map(r => r.validation));
      setError('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getValidationStatus = (ueId) => {
    const validation = validations.find(v => v.ue._id === ueId);
    return validation;
  };

  return (
    <div className="validation-container">
      <div className="validation-header">
        <h2>Statut de Validation des UEs</h2>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="student-selector">
        <label htmlFor="student-select">Sélectionner un étudiant:</label>
        <select
          id="student-select"
          value={selectedStudent?._id || ''}
          onChange={(e) => {
            const student = students.find(s => s._id === e.target.value);
            if (student) {
              handleStudentSelect(student);
            }
          }}
        >
          <option value="">-- Choisir un étudiant --</option>
          {students.map(student => (
            <option key={student._id} value={student._id}>
              {student.firstname} {student.lastname} (ID: {student.id})
            </option>
          ))}
        </select>
      </div>

      {selectedStudent && (
        <div className="validation-content">
          <h3>Résultats pour: {selectedStudent.firstname} {selectedStudent.lastname}</h3>

          {ues.length === 0 ? (
            <p className="no-data">Aucune UE trouvée</p>
          ) : (
            <div className="validations-grid">
              {ues.map(ue => {
                const validation = getValidationStatus(ue._id);
                return (
                  <div key={ue._id} className="validation-card">
                    <div className="validation-card-header">
                      <h4>{ue.name}</h4>
                      <span className="ue-code">{ue.code}</span>
                    </div>

                    <div className="validation-card-body">
                      <div className="ue-info">
                        <p><strong>Promotion:</strong> {ue.promotion}</p>
                        <p><strong>Crédits:</strong> {ue.creditPoints} ECTS</p>
                        <p><strong>Moyenne minimale:</strong> {ue.minAverageForValidation}/100</p>
                      </div>

                      {validation ? (
                        <div className="validation-result">
                          <div className={`status-badge ${validation.isValidated ? 'validated' : 'not-validated'}`}>
                            {validation.isValidated ? '✓ Validée' : '✗ Non validée'}
                          </div>

                          <div className="grade-info">
                            <p><strong>Moyenne:</strong> {validation.averageGrade}/100</p>
                            {validation.hasEliminatoryGrade && (
                              <p className="eliminatory-warning">
                                ⚠ Note éliminatoire détectée
                              </p>
                            )}
                          </div>

                          {validation.courseGrades && validation.courseGrades.length > 0 && (
                            <div className="course-details">
                              <strong>Notes par matière:</strong>
                              <ul>
                                {validation.courseGrades.map((cg, idx) => {
                                  const courseName = typeof cg.course === 'object' 
                                    ? (cg.course?.name || cg.course?.code || 'Matière') 
                                    : 'Matière';
                                  return (
                                    <li key={idx} className={cg.isEliminatory ? 'eliminatory' : ''}>
                                      <span>{courseName}</span>
                                      <span className="grade">
                                        {cg.grade}/100
                                        {cg.isEliminatory && <span className="badge">Éliminatoire</span>}
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="no-validation">
                          <p>Pas de notes enregistrées</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default UEValidationStatus;
