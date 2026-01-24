import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Divider,
  Avatar,
  Box,
  Typography,
  Button
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home as HomeIcon,
  School as SchoolIcon,
  MenuBook as MenuBookIcon,
  Person as PersonIcon,
  Grade as GradeIcon,
  CardMembership as CardMembershipIcon,
  Assessment as AssessmentIcon,
  Info as InfoIcon,
  Logout as LogoutIcon,
  ChevronLeft as ChevronLeftIcon,
  Dashboard as DashboardIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import universityLogo from '../assets/univ.avif';

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Icons mapping
  const iconMap = {
    'Home': <HomeIcon />,
    'Dashboard': <DashboardIcon />,
    'Étudiants': <SchoolIcon />,
    'Matières': <MenuBookIcon />,
    'Professeurs': <PersonIcon />,
    'Notes': <GradeIcon />,
    'Mes Notes': <GradeIcon />,
    'Diplômes': <CardMembershipIcon />,
    'Statistiques': <AssessmentIcon />,
    'À propos': <InfoIcon />
  };

  // Define menu items based on roles
  const getMenuItems = () => {
    if (!user) return [];

    const menuByRole = {
      ADMIN: [
        { label: 'Home', path: '/admin-dashboard' },
        { label: 'Étudiants', path: '/students' },
        { label: 'Matières', path: '/matieres' },
        { label: 'Professeurs', path: '/professeurs' },
        { label: 'Notes', path: '/notes' },
        { label: 'Diplômes', path: '/diplomas' },
        { label: 'Statistiques', path: '/statistics' },
        { label: 'À propos', path: '/apropos' }
      ],
      SCOLARITE: [
        { label: 'Home', path: '/scolarite' },
        { label: 'Étudiants', path: '/students' },
        { label: 'Matières', path: '/matieres' },
        { label: 'Notes', path: '/notes' },
        { label: 'Statistiques', path: '/statistics' }
      ],
      TEACHER: [
        { label: 'Home', path: '/teacher-dashboard' },
        { label: 'Matières', path: '/matieres' },
        { label: 'Notes', path: '/notes' },
        { label: 'Statistiques', path: '/statistics' }
      ],
      STUDENT: [
        { label: 'Home', path: '/student-dashboard' },
        { label: 'Mes Notes', path: '/notes' },
        { label: 'Statistiques', path: '/statistics' }
      ]
    };

    return menuByRole[user.role] || [];
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    setSidebarOpen(false);
  };

  const handleNavigate = (path) => {
    navigate(path);
    setSidebarOpen(false);
  };

  const menuItems = getMenuItems();

  // Si pas d'utilisateur, afficher seulement le logo
  if (!user) {
    return (
      <header style={{ margin: '1.5rem 0' }}>
        <div className="header-center" style={{ textAlign: 'center' }}>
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
          <h1 style={{ fontSize: '3.5rem', margin: '0.5rem 0', color: '#e0e0e0' }}>
            Introduction à React
          </h1>
          <h2 style={{ fontSize: '1.4rem', margin: '0.5rem 0', color: '#aaa' }}>
            À la découverte des premières notions de React
          </h2>
        </div>
      </header>
    );
  }

  return (
    <>
      {/* Hamburger Button - Fixed Position */}
      <IconButton
        onClick={toggleSidebar}
        sx={{
          position: 'fixed',
          top: 16,
          left: 16,
          zIndex: 1300,
          bgcolor: 'rgba(255, 255, 255, 0.9)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          '&:hover': {
            bgcolor: 'white',
            transform: 'scale(1.1)'
          },
          transition: 'all 0.3s ease'
        }}
      >
        <MenuIcon sx={{ color: '#61dafb' }} />
      </IconButton>

      {/* Sidebar Drawer */}
      <Drawer
        anchor="left"
        open={sidebarOpen}
        onClose={toggleSidebar}
        sx={{
          '& .MuiDrawer-paper': {
            width: 280,
            bgcolor: '#1a1a1a',
            color: 'white',
            boxShadow: '4px 0 20px rgba(0,0,0,0.5)'
          }
        }}
      >
        {/* Close Button */}
        <Box sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          p: 2,
          borderBottom: '1px solid #333'
        }}>
          <IconButton
            onClick={toggleSidebar}
            sx={{
              color: '#61dafb',
              '&:hover': { bgcolor: '#252525' }
            }}
          >
            <ChevronLeftIcon />
          </IconButton>
        </Box>

        {/* User Profile Section */}
        <Box sx={{
          p: 3,
          background: 'linear-gradient(135deg, #61dafb 0%, #4aa8cc 100%)',
          borderBottom: '1px solid #333'
        }}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{
              width: 56,
              height: 56,
              bgcolor: '#fff',
              color: '#61dafb',
              fontWeight: 'bold',
              fontSize: '1.5rem'
            }}>
              {user?.firstname?.[0] || user?.email?.[0] || 'U'}
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'white' }}>
                {user?.firstname || user?.email || 'Utilisateur'}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
                {user?.role || 'USER'}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Navigation Menu */}
        <List sx={{ flexGrow: 1, py: 2 }}>
          {menuItems.map((item, index) => (
            <ListItem key={index} disablePadding>
              <ListItemButton
                onClick={() => handleNavigate(item.path)}
                sx={{
                  py: 1.5,
                  px: 3,
                  '&:hover': {
                    bgcolor: '#252525',
                    borderLeft: '4px solid #61dafb'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                <ListItemIcon sx={{ color: '#61dafb', minWidth: 40 }}>
                  {iconMap[item.label] || <HomeIcon />}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  sx={{
                    '& .MuiTypography-root': {
                      fontWeight: 500,
                      fontSize: '0.95rem'
                    }
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Divider sx={{ borderColor: '#333' }} />

        {/* Logout Button */}
        <Box sx={{ p: 2 }}>
          <Button
            fullWidth
            variant="contained"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
            sx={{
              bgcolor: '#d32f2f',
              color: 'white',
              py: 1.5,
              fontWeight: 'bold',
              textTransform: 'none',
              fontSize: '1rem',
              '&:hover': {
                bgcolor: '#b71c1c',
                transform: 'translateY(-2px)',
                boxShadow: '0 4px 12px rgba(211, 47, 47, 0.4)'
              },
              transition: 'all 0.3s ease'
            }}
          >
            Déconnexion
          </Button>
        </Box>
      </Drawer>

      {/* Header Content - Logo and Title */}
      <header style={{ margin: '1.5rem 0', marginTop: '80px' }}>
        <div className="header-center" style={{ textAlign: 'center' }}>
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
          <h1 style={{ fontSize: '3.5rem', margin: '0.5rem 0', color: '#e0e0e0' }}>
            Introduction à React
          </h1>
          <h2 style={{ fontSize: '1.4rem', margin: '0.5rem 0', color: '#aaa' }}>
            À la découverte des premières notions de React
          </h2>
        </div>
      </header>
    </>
  );
}

export default Header;