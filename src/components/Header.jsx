import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import universityLogo from '../assets/univ.avif';

function Header() {
  // Simuler le rôle de l'utilisateur (à remplacer par vraie authentification)
  // Options: 'admin', 'student', 'professor', 'scolarite'
  const [userRole, setUserRole] = useState('admin'); // Changez ceci pour tester

  // Définition des menus selon les rôles
  const menusByRole = {
    admin: [
      { label: 'Home', path: '/' },
      { label: 'Dashboard Admin', path: '/admin-dashboard' },
      { label: 'Dashboard Étudiant', path: '/student-dashboard' },
      { label: 'Scolarité', path: '/scolarite' },
      { label: 'Étudiants', path: '/etudiants' },
      { label: 'Notes', path: '/notes' },
      { label: 'Matières', path: '/matieres' },
      { label: 'Professeurs', path: '/professeurs' },
      { label: 'UEs', path: '/ues' },
      { label: 'Validation UE', path: '/ues/validation' },
      { label: 'Diplômes', path: '/diplomas' },
      { label: 'Statistiques', path: '/statistics' },
      { label: 'À propos', path: '/apropos' }
    ],
    student: [
      { label: 'Home', path: '/' },
      { label: 'Mon Dashboard', path: '/student-dashboard' },
      { label: 'Mes Notes', path: '/notes' },
      { label: 'Mes UEs', path: '/ues/validation' },
      { label: 'Mon Diplôme', path: '/diplomas' },
      { label: 'À propos', path: '/apropos' }
    ],
    professor: [
      { label: 'Home', path: '/' },
      { label: 'Mes Cours', path: '/matieres' },
      { label: 'Mes Étudiants', path: '/etudiants' },
      { label: 'Notes', path: '/notes' },
      { label: 'Statistiques', path: '/statistics' },
      { label: 'À propos', path: '/apropos' }
    ],
    scolarite: [
      { label: 'Home', path: '/' },
      { label: 'Scolarité', path: '/scolarite' },
      { label: 'Étudiants', path: '/etudiants' },
      { label: 'Notes', path: '/notes' },
      { label: 'UEs', path: '/ues' },
      { label: 'Validation UE', path: '/ues/validation' },
      { label: 'Diplômes', path: '/diplomas' },
      { label: 'Statistiques', path: '/statistics' },
      { label: 'À propos', path: '/apropos' }
    ]
  };

  const menuItems = menusByRole[userRole] || menusByRole.student;

  return (
    <header style={{ margin: '1.5rem 0' }}>
      {/* MENU À GAUCHE */}
      <nav>
        <ul
          style={{
            display: 'flex',
            gap: '18px',
            listStyle: 'none',
            margin: 0,
            padding: '12px 20px',
            flexWrap: 'wrap',
            justifyContent: 'center'
          }}
        >
          {menuItems.map(item => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                style={({ isActive }) => ({
                  textDecoration: 'none',
                  cursor: 'pointer',
                  fontWeight: isActive ? 'bold' : '500',
                  color: isActive ? '#61dafb' : '#e0e0e0',
                  borderBottom: isActive ? '2px solid #61dafb' : 'none',
                  paddingBottom: '4px',
                  fontSize: '1rem',
                  whiteSpace: 'nowrap'
                })}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* CONTENU CENTRÉ */}
      <div className="header-center" style={{ marginTop: '1.5rem' }}>
        <img
          src={universityLogo}
          alt="University logo"
          style={{
            width: '150px',
            height: '150px',
            objectFit: 'cover',
            borderRadius: '8px',
            marginBottom: '1rem'
          }}
        />

        <h1 style={{ fontSize: '3.5rem', margin: '0.5rem 0' }}>Introduction à React</h1>
        <h2 style={{ fontSize: '1.4rem', margin: '0.5rem 0' }}>À la découverte des premières notions de React</h2>
        
        {/* Sélecteur de rôle discret en bas */}
        <div style={{ marginTop: '1rem' }}>
          <select 
            value={userRole} 
            onChange={(e) => setUserRole(e.target.value)}
            style={{
              padding: '6px 12px',
              borderRadius: '20px',
              border: '1px solid #61dafb',
              background: 'rgba(26, 26, 26, 0.8)',
              color: '#61dafb',
              fontSize: '0.85rem',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="admin">👨‍💼 Admin</option>
            <option value="student">👨‍🎓 Étudiant</option>
            <option value="professor">👨‍🏫 Professeur</option>
            <option value="scolarite">📋 Scolarité</option>
          </select>
        </div>
      </div>
    </header>
  );
}

export default Header;
