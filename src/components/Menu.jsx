import { Routes, Route, Navigate } from "react-router-dom";
import NotesTable from "./NotesTable";
import EtudiantsTable from "./EtudiantsTable";
import MatieresTable from "./MatieresTable";
import AProposContent from "./AProposContent";
import Home from "./Home";
import StudentDetail from "./StudentDetail";
import CourseDetail from "./CourseDetail";
import GradeDetail from "./GradeDetail";
import FormulaireEtudiant from "./FormulaireEtudiant";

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
        <Route path="/courses/:id" element={<CourseDetail />} />
        <Route path="/matieres/:id" element={<CourseDetail />} />
        <Route path="/grades/:id" element={<GradeDetail />} />
        <Route path="/apropos" element={<AProposContent />} />
      </Routes>
    </main>
  );
}

export default Menu;