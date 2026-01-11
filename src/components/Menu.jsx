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
import UEsList from "./UEsList";
import UEValidationStatus from "./UEValidationStatus";

function Menu() {
  return (
    <main>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/students" element={<EtudiantsTable />} />
        <Route path="/students/:id" element={<StudentDetail />} />
        <Route path="/notes" element={<NotesTable />} />
        <Route path="/notes/:id" element={<GradeDetail />} />
        <Route path="/etudiants" element={<EtudiantsTable />} />
        <Route path="/etudiants/:id" element={<StudentDetail />} />
        <Route path="/ajouter-etudiant" element={<FormulaireEtudiant />} />
        <Route path="/matieres" element={<MatieresTable />} />
        <Route path="/courses" element={<MatieresTable />} />
        {/* Les routes pour AddCourse et CourseDetail ont été supprimées car les composants n'existent plus */}
        <Route path="/grades/:id" element={<GradeDetail />} />
        <Route path="/apropos" element={<AProposContent />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/ues" element={<UEsList />} />
        <Route path="/ues/validation" element={<UEValidationStatus />} />
      </Routes>
    </main>
  );
}

export default Menu;