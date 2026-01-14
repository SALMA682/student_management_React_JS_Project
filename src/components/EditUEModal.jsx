import { useState, useEffect } from 'react';
import './Modal.css';

function EditUEModal({ ue, onClose, onUEUpdated }) {
  const [formData, setFormData] = useState({
    name: ue.name || '',
    code: ue.code || '',
    promotion: ue.promotion || '',
    creditPoints: ue.creditPoints || 3,
    minAverageForValidation: ue.minAverageForValidation || 50,
    description: ue.description || '',
    courseIds: (ue.courses || []).map(c => c._id),
    compensationEnabled: ue.compensationEnabled !== undefined ? ue.compensationEnabled : true,
  });

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Récupérer les matières
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('http://localhost:8010/api/courses');
        const data = await response.json();
        setCourses(data);
      } catch (err) {
        setError('Erreur lors du chargement des matières');
        console.error(err);
      }
    };
    fetchCourses();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (
        name === 'creditPoints' || name === 'minAverageForValidation' 
          ? parseFloat(value) 
          : value
      ),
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
      const response = await fetch(`http://localhost:8010/api/ues/${ue._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la mise à jour');
      }

      onUEUpdated();
      setError('');
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour de l\'UE');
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
          <h2>Modifier l'Unité d'Enseignement</h2>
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
              rows="3"
            />
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="compensationEnabled"
                checked={formData.compensationEnabled}
                onChange={handleChange}
              />
              <span>Activer la compensation entre matières</span>
            </label>
          </div>

          <div className="form-group">
            <label>Matières de l'UE</label>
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
              {loading ? 'Mise à jour...' : 'Enregistrer les modifications'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditUEModal;
