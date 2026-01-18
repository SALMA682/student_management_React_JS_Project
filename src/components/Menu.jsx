import { Routes, Route, Navigate } from "react-router-dom";
import NotesTable from "./NotesTable";
import EtudiantsTable from "./EtudiantsTable";
import MatieresTable from "./MatieresTable";
import AProposContent from "./AProposContent";
import Home from "./Home";
import StudentDetail from "./StudentDetail";
import GradeDetail from "./GradeDetail";
import FormulaireEtudiant from "./FormulaireEtudiant";
import Statistics from "./Statistics";
import DiplomasTable from "./DiplomasTable";

import LoginPage from "./LoginPage";
import ProtectedRoute from "./ProtectedRoute";

function Menu() {
  return (
    <main>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />

        <Route path="/students" element={<ProtectedRoute roles={['ADMIN', 'SCOLARITE']}><EtudiantsTable /></ProtectedRoute>} />
        <Route path="/students/:id" element={<ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'TEACHER']}><StudentDetail /></ProtectedRoute>} />
        <Route path="/etudiants" element={<Navigate to="/students" replace />} />
        <Route path="/etudiants/:id" element={<Navigate to="/students/:id" replace />} />

        <Route path="/ajouter-etudiant" element={<ProtectedRoute roles={['ADMIN', 'SCOLARITE']}><FormulaireEtudiant /></ProtectedRoute>} />

        <Route path="/notes" element={<ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'TEACHER']}><NotesTable /></ProtectedRoute>} />
        <Route path="/notes/:id" element={<ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'TEACHER']}><GradeDetail /></ProtectedRoute>} />
        <Route path="/grades/:id" element={<GradeDetail />} />

        <Route path="/matieres" element={<ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'TEACHER']}><MatieresTable /></ProtectedRoute>} />
        <Route path="/courses" element={<Navigate to="/matieres" replace />} />

        <Route path="/statistics" element={<ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'STUDENT']}><Statistics /></ProtectedRoute>} />

        <Route path="/diplomas" element={<ProtectedRoute roles={['ADMIN', 'SCOLARITE']}><DiplomasTable /></ProtectedRoute>} />

        <Route path="/apropos" element={<AProposContent />} />
      </Routes>
    </main>
  );
}

export default Menu;