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
  Button,
  Switch,
  FormControlLabel,
  useTheme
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
  Dashboard as DashboardIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useColorMode } from '../context/ColorModeContext';
import universityLogo from '../assets/univ.avif';

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const colorMode = useColorMode();
  const theme = useTheme();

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
      <Box component="header" sx={{ py: 4, bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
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
          <h1 style={{ fontSize: '3.5rem', margin: '0.5rem 0', color: theme.palette.text.primary }}>
            Introduction à React
          </h1>
          <h2 style={{ fontSize: '1.4rem', margin: '0.5rem 0', color: theme.palette.text.secondary }}>
            À la découverte des premières notions de React
          </h2>
        </div>
      </Box>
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
          bgcolor: 'background.paper',
          color: 'primary.main',
          boxShadow: 3,
          '&:hover': {
            bgcolor: 'action.hover',
            transform: 'scale(1.1)'
          },
          transition: 'all 0.3s ease'
        }}
      >
        <MenuIcon />
      </IconButton>

      {/* Sidebar Drawer */}
      <Drawer
        anchor="left"
        open={sidebarOpen}
        onClose={toggleSidebar}
        sx={{
          '& .MuiDrawer-paper': {
            width: 280,
            bgcolor: 'background.paper',
            color: 'text.primary',
            boxShadow: 8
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
              color: 'primary.main',
              '&:hover': { bgcolor: 'action.hover' }
            }}
          >
            <ChevronLeftIcon />
          </IconButton>
        </Box>

        {/* User Profile Section with role-based background */}
        <Box sx={{
          p: 3,
          background: (theme) => {
            const roleColors = {
              'ADMIN': theme.palette.primary.main,
              'STUDENT': '#9c27b0', // Purple
              'TEACHER': '#2e7d32', // Green
              'SCOLARITE': '#00bcd4', // Cyan
              'USER': '#757575' // Gray
            };
            const baseColor = roleColors[user?.role] || theme.palette.primary.main;
            return `linear-gradient(135deg, ${baseColor} 0%, ${theme.palette.mode === 'dark' ? '#121212' : '#f5f5f5'} 100%)`;
          },
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{
              width: 56,
              height: 56,
              bgcolor: 'background.paper',
              color: (theme) => {
                const roleColors = {
                  'ADMIN': theme.palette.primary.main,
                  'STUDENT': '#9c27b0',
                  'TEACHER': '#2e7d32',
                  'SCOLARITE': '#00bcd4'
                };
                return roleColors[user?.role] || theme.palette.primary.main;
              },
              fontWeight: 'bold',
              fontSize: '1.5rem',
              border: '2px solid',
              borderColor: 'white'
            }}>
              {user?.firstname?.[0] || user?.email?.[0] || 'U'}
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'white', textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}>
                {user?.firstname || user?.email?.split('@')[0] || 'Utilisateur'}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>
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
                    bgcolor: 'action.hover',
                    borderLeft: (theme) => `4px solid ${theme.palette.primary.main}`
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                <ListItemIcon sx={{ color: 'primary.main', minWidth: 40 }}>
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

        {/* Theme Toggle */}
        <Box sx={{ px: 2, py: 1 }}>
          <FormControlLabel
            control={
              <Switch
                checked={theme.palette.mode === 'dark'}
                onChange={colorMode.toggleColorMode}
                color="primary"
                icon={<LightModeIcon sx={{ fontSize: 20 }} />}
                checkedIcon={<DarkModeIcon sx={{ fontSize: 20 }} />}
              />
            }
            label={
              <Typography variant="body2" sx={{ color: 'text.primary', ml: 1 }}>
                {theme.palette.mode === 'dark' ? 'Mode Sombre' : 'Mode Clair'}
              </Typography>
            }
            sx={{ m: 0, width: '100%', justifyContent: 'flex-start' }}
          />
        </Box>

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
      <Box component="header" sx={{
        py: 4,
        px: 2,
        bgcolor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
        boxShadow: 2
      }}>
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
          <h1 style={{ fontSize: '3.5rem', margin: '0.5rem 0', color: theme.palette.text.primary }}>
            Introduction à React
          </h1>
          <h2 style={{ fontSize: '1.4rem', margin: '0.5rem 0', color: theme.palette.text.secondary }}>
            À la découverte des premières notions de React
          </h2>
        </div>
      </Box>
    </>
  );
}

export default Header;