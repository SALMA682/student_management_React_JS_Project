import { NavLink } from 'react-router-dom';
import universityLogo from '../assets/univ.avif';

function Header() {
  const menuItems = [
    { label: 'Home', path: '/' },
    { label: 'Dashboard Admin', path: '/admin-dashboard' },
    { label: 'Scolarité', path: '/scolarite' },
    { label: 'Notes', path: '/notes' },
    { label: 'Etudiants', path: '/etudiants' },
    { label: 'Matières', path: '/matieres' },
    { label: 'Professeurs', path: '/professeurs' },
    { label: 'UEs', path: '/ues' },
    { label: 'Validation UE', path: '/ues/validation' },
    { label: 'Diplômes', path: '/diplomas' },
    { label: 'Statistiques', path: '/statistics' },
    { label: 'À propos', path: '/apropos' }
  ];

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
      </div>
    </header>
  );
}

export default Header;
