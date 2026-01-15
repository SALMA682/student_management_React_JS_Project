import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Etudiants from './pages/Etudiants';
import Notes from './pages/Notes';
import Matieres from './pages/Matieres';
import Professeurs from './pages/Professeurs'; // ✅ Nouveau
import Statistiques from './pages/Statistiques';
import APropos from './pages/APropos';
import AjouterEtudiant from './pages/AjouterEtudiant';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/notes" className="nav-link">Notes</Link>
          <Link to="/etudiants" className="nav-link">Etudiants</Link>
          <Link to="/matieres" className="nav-link">Matières</Link>
          <Link to="/professeurs" className="nav-link">Professeurs</Link> {/* ✅ Nouveau */}
          <Link to="/statistiques" className="nav-link">Statistiques</Link>
          <Link to="/a-propos" className="nav-link">À propos</Link>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/etudiants" element={<Etudiants />} />
          <Route path="/matieres" element={<Matieres />} />
          <Route path="/professeurs" element={<Professeurs />} /> {/* ✅ Nouveau */}
          <Route path="/statistiques" element={<Statistiques />} />
          <Route path="/a-propos" element={<APropos />} />
          <Route path="/ajouter-etudiant" element={<AjouterEtudiant />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;