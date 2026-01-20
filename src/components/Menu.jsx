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
import LoginPage from "./LoginPage";
import ProtectedRoute from "./ProtectedRoute";
import RoleRedirect from "./RoleRedirect";
import TeacherDashboard from "./TeacherDashboard";

function Menu() {
  return (
    <main>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/apropos" element={<AProposContent />} />

        {/* Home - Accessible to all authenticated users */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } 
        />

        {/* Dashboards */}
        <Route 
          path="/admin-dashboard" 
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/scolarite" 
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE']}>
              <Scolarite />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/student-dashboard" 
          element={
            <ProtectedRoute roles={['STUDENT']}>
              <StudentDashboard />
            </ProtectedRoute>
          } 
        />

        {/* Home - Accessible to all authenticated users */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <RoleRedirect />
            </ProtectedRoute>
          }
        />

        {/* Dashboards */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/scolarite"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE']}>
              <Scolarite />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student-dashboard"
          element={
            <ProtectedRoute roles={['STUDENT']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher-dashboard"
          element={
            <ProtectedRoute roles={['TEACHER', 'ADMIN']}>
              <TeacherDashboard />
            </ProtectedRoute>
          }
        />

        {/* Students Routes */}
        <Route
          path="/students"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE']}>
              <EtudiantsTable />
            </ProtectedRoute>
          }
        />
        <Route
          path="/students/:id"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'TEACHER']}>
              <StudentDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ajouter-etudiant"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE']}>
              <FormulaireEtudiant />
            </ProtectedRoute>
          }
        />

        {/* Redirects for old routes */}
        <Route path="/etudiants" element={<Navigate to="/students" replace />} />
        <Route path="/etudiants/:id" element={<Navigate to="/students/:id" replace />} />

        {/* Grades/Notes Routes */}
        <Route
          path="/notes"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'TEACHER', 'STUDENT']}>
              <NotesTable />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notes/:id"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'TEACHER']}>
              <GradeDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/grades/:id"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'TEACHER']}>
              <GradeDetail />
            </ProtectedRoute>
          }
        />

        {/* Courses/Matières Routes */}
        <Route
          path="/matieres"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'TEACHER']}>
              <MatieresTable />
            </ProtectedRoute>
          }
        />
        <Route path="/courses" element={<Navigate to="/matieres" replace />} />

        {/* Professors Route */}
        <Route
          path="/professeurs"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE']}>
              <ProfesseurTable />
            </ProtectedRoute>
          }
        />

        {/* UEs (Unités d'Enseignement) Routes */}
        <Route
          path="/ues"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE']}>
              <UEsList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ues/validation"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'STUDENT']}>
              <UEValidationStatus />
            </ProtectedRoute>
          }
        />

        {/* Statistics Route */}
        <Route
          path="/statistics"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'TEACHER', 'STUDENT']}>
              <Statistics />
            </ProtectedRoute>
          }
        />

        {/* Diplomas Route */}
        <Route
          path="/diplomas"
          element={
            <ProtectedRoute roles={['ADMIN', 'SCOLARITE', 'STUDENT']}>
              <DiplomasTable />
            </ProtectedRoute>
          }
        />

        {/* 404 - Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
  );
}

export default Menu;