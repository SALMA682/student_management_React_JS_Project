import { useState, useEffect } from 'react';
import './UEsList.css';
import AddUEModal from './AddUEModal';
import EditUEModal from './EditUEModal';

function UEsList() {
  const [ues, setUes] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUE, setSelectedUE] = useState(null);
  const [filteredUes, setFilteredUes] = useState([]);
  const [promotionFilter, setPromotionFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Récupérer les UEs
  const fetchUEs = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8010/api/ues');
      const data = await response.json();
      setUes(data);
      setError('');
    } catch (err) {
      setError('Erreur lors de la récupération des UEs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Charger les UEs au montage
  useEffect(() => {
    fetchUEs();
  }, []);

  // Filtrer les UEs par promotion
  useEffect(() => {
    if (promotionFilter) {
      setFilteredUes(ues.filter(ue => ue.promotion === promotionFilter));
    } else {
      setFilteredUes(ues);
    }
  }, [ues, promotionFilter]);

  // Supprimer une UE
  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette UE ?')) {
      try {
        const response = await fetch(`http://localhost:8010/api/ues/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          fetchUEs();
          setError('');
        }
      } catch (err) {
        setError('Erreur lors de la suppression');
        console.error(err);
      }
    }
  };

  // Ouvrir modal d'édition
  const handleEdit = (ue) => {
    setSelectedUE(ue);
    setShowEditModal(true);
  };

  // Gérer l'ajout d'une UE
  const handleUEAdded = () => {
    setShowAddModal(false);
    fetchUEs();
  };

  // Gérer la modification d'une UE
  const handleUEUpdated = () => {
    setShowEditModal(false);
    setSelectedUE(null);
    fetchUEs();
  };

  // Obtenir la liste des promotions uniques
  const promotions = [...new Set(ues.map(ue => ue.promotion))].sort();

  return (
    <div className="ues-container">
      <div className="ues-header">
        <h2>Gestion des Unités d'Enseignement (UE)</h2>
        <button 
          className="btn-add" 
          onClick={() => setShowAddModal(true)}
        >
          + Ajouter une UE
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Filtre par promotion */}
      {promotions.length > 0 && (
        <div className="filter-section">
          <label htmlFor="promotion-filter">Filtrer par promotion:</label>
          <select
            id="promotion-filter"
            value={promotionFilter}
            onChange={(e) => setPromotionFilter(e.target.value)}
          >
            <option value="">Toutes les promotions</option>
            {promotions.map(promo => (
              <option key={promo} value={promo}>{promo}</option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="loading">Chargement...</div>
      ) : filteredUes.length === 0 ? (
        <div className="no-data">Aucune UE trouvée</div>
      ) : (
        <div className="ues-grid">
          {filteredUes.map(ue => (
            <div key={ue._id} className="ue-card">
              <div className="ue-header-card">
                <h3>{ue.name}</h3>
                <span className="ue-code">{ue.code}</span>
              </div>
              
              <div className="ue-body">
                <p><strong>Promotion:</strong> {ue.promotion}</p>
                <p><strong>Crédits:</strong> {ue.creditPoints} ECTS</p>
                <p><strong>Moyenne minimale:</strong> {ue.minAverageForValidation}/100</p>
                <p><strong>Matières:</strong> {ue.courses?.length || 0}</p>
                
                {ue.courses && ue.courses.length > 0 && (
                  <div className="courses-list">
                    <strong>Matières:</strong>
                    <ul>
                      {ue.courses.map(course => (
                        <li key={course._id}>{course.name}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {ue.description && (
                  <p className="description"><strong>Description:</strong> {ue.description}</p>
                )}

                <div className="compensation-info">
                  <strong>Compensation:</strong> {ue.compensationEnabled ? '✓ Activée' : '✗ Désactivée'}
                </div>
              </div>

              <div className="ue-footer">
                <button 
                  className="btn-edit"
                  onClick={() => handleEdit(ue)}
                >
                  Modifier
                </button>
                <button 
                  className="btn-delete"
                  onClick={() => handleDelete(ue._id)}
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showAddModal && (
        <AddUEModal 
          onClose={() => setShowAddModal(false)}
          onUEAdded={handleUEAdded}
        />
      )}

      {showEditModal && selectedUE && (
        <EditUEModal 
          ue={selectedUE}
          onClose={() => setShowEditModal(false)}
          onUEUpdated={handleUEUpdated}
        />
      )}
    </div>
  );
}

export default UEsList;
