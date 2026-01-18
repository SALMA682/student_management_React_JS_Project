import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import universityLogo from '../assets/univ.avif';
import { Button } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Define menu items based on roles
  const getMenuItems = () => {
    if (!user) return [];

    const menuByRole = {
      ADMIN: [
        { label: 'Home', path: '/' },
        { label: 'Étudiants', path: '/students' },
        { label: 'Matières', path: '/matieres' },
        { label: 'Notes', path: '/notes' },
        { label: 'Diplômes', path: '/diplomas' },
        { label: 'Statistiques', path: '/statistics' },
        { label: 'À propos', path: '/apropos' }
      ],
      SCOLARITE: [
        { label: 'Home', path: '/' },
        { label: 'Étudiants', path: '/students' },
        { label: 'Matières', path: '/matieres' },
        { label: 'Notes', path: '/notes' },
        { label: 'Statistiques', path: '/statistics' }
      ],
      TEACHER: [
        { label: 'Home', path: '/' },
        { label: 'Matières', path: '/matieres' },
        { label: 'Notes', path: '/notes' },
        { label: 'Statistiques', path: '/statistics' }
      ],
      STUDENT: [
        { label: 'Home', path: '/' },
        { label: 'Mes Notes', path: '/notes' },
        { label: 'Statistiques', path: '/statistics' }
      ]
    };

    return menuByRole[user.role] || [];
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = getMenuItems();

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
            padding: 0,
            alignItems: 'center',
            flexWrap: 'wrap'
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

          {/* User info and logout button */}
          {user && (
            <>
              <li style={{ marginLeft: 'auto', color: '#aaa', fontSize: '0.9rem' }}>
                {user.firstname || user.email} ({user.role})
              </li>
              <li>
                <Button
                  onClick={handleLogout}
                  startIcon={<LogoutIcon />}
                  sx={{
                    color: '#ff5252',
                    borderColor: '#ff5252',
                    '&:hover': {
                      borderColor: '#d32f2f',
                      backgroundColor: 'rgba(255, 82, 82, 0.1)'
                    }
                  }}
                  variant="outlined"
                  size="small"
                >
                  Déconnexion
                </Button>
              </li>
            </>
          )}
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
      </div>
    </header>
  );
}

export default Header;