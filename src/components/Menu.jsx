import { Routes, Route, Navigate } from "react-router-dom";
import NotesTable from "./NotesTable";
import EtudiantsTable from "./EtudiantsTable";
import MatieresTable from "./MatieresTable";
import ProfesseurTable from "./ProfesseurTable";
import AProposContent from "./AProposContent";
import Home from "./Home";
import StudentDetail from "./StudentDetail";
import GradeDetail from "./GradeDetail";
import FormulaireEtudiant from "./FormulaireEtudiant";
import Statistics from "./Statistics";
import UEsList from "./UEsList";
import UEValidationStatus from "./UEValidationStatus";
import DiplomasTable from "./DiplomasTable";
import AdminDashboard from "./AdminDashboard";
import Scolarite from "./Scolarite";
import StudentDashboard from "./StudentDashboard";

function Menu() {
  return (
    <main>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/scolarite" element={<Scolarite />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/students" element={<EtudiantsTable />} />
        <Route path="/students/:id" element={<StudentDetail />} />
        <Route path="/notes" element={<NotesTable />} />
        <Route path="/notes/:id" element={<GradeDetail />} />
        <Route path="/etudiants" element={<EtudiantsTable />} />
        <Route path="/etudiants/:id" element={<StudentDetail />} />
        <Route path="/ajouter-etudiant" element={<FormulaireEtudiant />} />
        <Route path="/matieres" element={<MatieresTable />} />
        <Route path="/courses" element={<MatieresTable />} />
        <Route path="/professeurs" element={<ProfesseurTable />} />
        <Route path="/grades/:id" element={<GradeDetail />} />
        <Route path="/apropos" element={<AProposContent />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/ues" element={<UEsList />} />
        <Route path="/ues/validation" element={<UEValidationStatus />} />
        <Route path="/diplomas" element={<DiplomasTable />} />
      </Routes>
    </main>
  );
}

export default Menu;