import { useState, useEffect } from 'react';
import './Modal.css';

function AddUEModal({ onClose, onUEAdded }) {
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    promotion: '',
    creditPoints: 3,
    minAverageForValidation: 50,
    description: '',
    courseIds: [],
  });

  const [courses, setCourses] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Récupérer les matières et promotions
  useEffect(() => {
    const fetchData = async () => {
      try {
        const coursesResponse = await fetch('http://localhost:8010/api/courses');
        const coursesData = await coursesResponse.json();
        setCourses(coursesData);

        // Extraire les promotions uniques des matières
        const uniquePromotions = [...new Set(coursesData.map(c => c.promotion || ''))].filter(Boolean);
        setPromotions(uniquePromotions);
      } catch (err) {
        setError('Erreur lors du chargement des données');
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'creditPoints' || name === 'minAverageForValidation' 
        ? parseFloat(value) 
        : value,
    }));
  };

  const handleCourseSelect = (courseId) => {
    setFormData(prev => ({
      ...prev,
      courseIds: prev.courseIds.includes(courseId)
        ? prev.courseIds.filter(id => id !== courseId)
        : [...prev.courseIds, courseId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.code || !formData.promotion) {
      setError('Les champs nom, code et promotion sont obligatoires');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8010/api/ues', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la création');
      }

      onUEAdded();
      setError('');
    } catch (err) {
      setError(err.message || 'Erreur lors de la création de l\'UE');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les matières selon la promotion sélectionnée
  const filteredCourses = formData.promotion
    ? courses.filter(course => !course.promotion || course.promotion === formData.promotion)
    : courses;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Ajouter une Unité d'Enseignement</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="name">Nom de l'UE *</label>
            <input
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="ex: Analyse et Algèbre"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="code">Code *</label>
            <input
              id="code"
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="ex: MAT-101"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="promotion">Promotion *</label>
            <input
              id="promotion"
              type="text"
              name="promotion"
              value={formData.promotion}
              onChange={handleChange}
              placeholder="ex: L1, L2, M1"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="creditPoints">Crédits ECTS</label>
            <input
              id="creditPoints"
              type="number"
              name="creditPoints"
              value={formData.creditPoints}
              onChange={handleChange}
              min="0"
              step="0.5"
            />
          </div>

          <div className="form-group">
            <label htmlFor="minAverageForValidation">Moyenne minimale pour validation (/100)</label>
            <input
              id="minAverageForValidation"
              type="number"
              name="minAverageForValidation"
              value={formData.minAverageForValidation}
              onChange={handleChange}
              min="0"
              max="100"
              step="0.5"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Description de l'UE"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Matières à inclure</label>
            <div className="courses-selection">
              {filteredCourses.length === 0 ? (
                <p className="no-courses">Aucune matière disponible</p>
              ) : (
                filteredCourses.map(course => (
                  <label key={course._id} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.courseIds.includes(course._id)}
                      onChange={() => handleCourseSelect(course._id)}
                    />
                    <span>{course.name}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Création...' : 'Créer l\'UE'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddUEModal;
