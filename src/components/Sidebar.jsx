import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    Drawer,
    Box,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Divider,
    Typography,
    Avatar,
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
    BarChart as BarChartIcon,
    Info as InfoIcon,
    Logout as LogoutIcon,
    Brightness4 as DarkModeIcon,
    Brightness7 as LightModeIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useColorMode } from '../context/ColorModeContext';

const DRAWER_WIDTH = 280;

function Sidebar() {
    const [open, setOpen] = useState(true);
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const colorMode = useColorMode();
    const theme = useTheme();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const toggleDrawer = () => {
        setOpen(!open);
    };

    // Icon mapping
    const iconMap = {
        'Home': HomeIcon,
        'Étudiants': SchoolIcon,
        'Matières': MenuBookIcon,
        'Professeurs': PersonIcon,
        'Notes': GradeIcon,
        'Mes Notes': GradeIcon,
        'Diplômes': CardMembershipIcon,
        'Statistiques': BarChartIcon,
        'À propos': InfoIcon
    };

    // Define menu items based on roles
    const getMenuItems = () => {
        if (!user) return [];

        const menuByRole = {
            ADMIN: [
                { label: 'Home', path: '/', icon: 'Home' },
                { label: 'Étudiants', path: '/students', icon: 'Étudiants' },
                { label: 'Matières', path: '/matieres', icon: 'Matières' },
                { label: 'Professeurs', path: '/professeurs', icon: 'Professeurs' },
                { label: 'Notes', path: '/notes', icon: 'Notes' },
                { label: 'Diplômes', path: '/diplomas', icon: 'Diplômes' },
                { label: 'Statistiques', path: '/statistics', icon: 'Statistiques' },
                { label: 'À propos', path: '/apropos', icon: 'À propos' }
            ],
            SCOLARITE: [
                { label: 'Home', path: '/', icon: 'Home' },
                { label: 'Étudiants', path: '/students', icon: 'Étudiants' },
                { label: 'Matières', path: '/matieres', icon: 'Matières' },
                { label: 'Notes', path: '/notes', icon: 'Notes' },
                { label: 'Statistiques', path: '/statistics', icon: 'Statistiques' }
            ],
            TEACHER: [
                { label: 'Home', path: '/', icon: 'Home' },
                { label: 'Matières', path: '/matieres', icon: 'Matières' },
                { label: 'Notes', path: '/notes', icon: 'Notes' },
                { label: 'Statistiques', path: '/statistics', icon: 'Statistiques' }
            ],
            STUDENT: [
                { label: 'Home', path: '/', icon: 'Home' },
                { label: 'Mes Notes', path: '/notes', icon: 'Mes Notes' },
                { label: 'Statistiques', path: '/statistics', icon: 'Statistiques' }
            ]
        };

        return menuByRole[user.role] || [];
    };

    const menuItems = getMenuItems();

    if (!user) return null;

    return (
        <>
            {/* Hamburger Menu Button - Fixed position */}
            <IconButton
                onClick={toggleDrawer}
                sx={{
                    position: 'fixed',
                    top: 16,
                    left: open ? DRAWER_WIDTH + 16 : 16,
                    zIndex: 1300,
                    backgroundColor: theme.palette.mode === 'dark' ? '#1e1e1e' : '#fff',
                    boxShadow: 2,
                    transition: 'left 0.3s',
                    '&:hover': {
                        backgroundColor: theme.palette.mode === 'dark' ? '#2d2d2d' : '#f5f5f5'
                    }
                }}
            >
                <MenuIcon />
            </IconButton>

            {/* Sidebar Drawer */}
            <Drawer
                variant="persistent"
                anchor="left"
                open={open}
                sx={{
                    width: DRAWER_WIDTH,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: DRAWER_WIDTH,
                        boxSizing: 'border-box',
                        backgroundColor: theme.palette.mode === 'dark' ? '#1e1e1e' : '#fff',
                        borderRight: `1px solid ${theme.palette.divider}`
                    }
                }}
            >
                {/* User Profile Section */}
                <Box sx={{ p: 2, textAlign: 'center' }}>
                    <Avatar
                        sx={{
                            width: 64,
                            height: 64,
                            margin: '0 auto',
                            mb: 1,
                            bgcolor: theme.palette.primary.main
                        }}
                    >
                        {(user.firstname?.[0] || user.email?.[0] || 'U').toUpperCase()}
                    </Avatar>
                    <Typography variant="subtitle1" fontWeight="bold">
                        {user.firstname || user.email}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {user.role}
                    </Typography>
                </Box>

                <Divider />

                {/* Navigation Links */}
                <List sx={{ flexGrow: 1, py: 2 }}>
                    {menuItems.map((item) => {
                        const IconComponent = iconMap[item.icon] || HomeIcon;
                        return (
                            <ListItem key={item.path} disablePadding>
                                <ListItemButton
                                    component={NavLink}
                                    to={item.path}
                                    sx={{
                                        py: 1.5,
                                        px: 3,
                                        '&.active': {
                                            backgroundColor: theme.palette.mode === 'dark'
                                                ? 'rgba(97, 218, 251, 0.15)'
                                                : 'rgba(25, 118, 210, 0.08)',
                                            borderLeft: `4px solid ${theme.palette.primary.main}`,
                                            '& .MuiListItemIcon-root': {
                                                color: theme.palette.primary.main
                                            },
                                            '& .MuiListItemText-primary': {
                                                color: theme.palette.primary.main,
                                                fontWeight: 'bold'
                                            }
                                        },
                                        '&:hover': {
                                            backgroundColor: theme.palette.mode === 'dark'
                                                ? 'rgba(255, 255, 255, 0.05)'
                                                : 'rgba(0, 0, 0, 0.04)'
                                        }
                                    }}
                                >
                                    <ListItemIcon sx={{ minWidth: 40 }}>
                                        <IconComponent />
                                    </ListItemIcon>
                                    <ListItemText primary={item.label} />
                                </ListItemButton>
                            </ListItem>
                        );
                    })}
                </List>

                <Divider />

                {/* Bottom Controls */}
                <Box sx={{ p: 2 }}>
                    {/* Theme Toggle */}
                    <FormControlLabel
                        control={
                            <Switch
                                checked={theme.palette.mode === 'dark'}
                                onChange={colorMode.toggleColorMode}
                                icon={<LightModeIcon />}
                                checkedIcon={<DarkModeIcon />}
                            />
                        }
                        label={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                {theme.palette.mode === 'dark' ? <DarkModeIcon fontSize="small" /> : <LightModeIcon fontSize="small" />}
                                <Typography variant="body2">
                                    {theme.palette.mode === 'dark' ? 'Mode Sombre' : 'Mode Clair'}
                                </Typography>
                            </Box>
                        }
                        sx={{ mb: 1, ml: 0 }}
                    />

                    {/* Logout Button */}
                    <ListItemButton
                        onClick={handleLogout}
                        sx={{
                            borderRadius: 1,
                            backgroundColor: theme.palette.mode === 'dark'
                                ? 'rgba(244, 67, 54, 0.1)'
                                : 'rgba(244, 67, 54, 0.05)',
                            '&:hover': {
                                backgroundColor: theme.palette.mode === 'dark'
                                    ? 'rgba(244, 67, 54, 0.2)'
                                    : 'rgba(244, 67, 54, 0.1)'
                            }
                        }}
                    >
                        <ListItemIcon sx={{ minWidth: 40, color: '#f44336' }}>
                            <LogoutIcon />
                        </ListItemIcon>
                        <ListItemText
                            primary="Déconnexion"
                            primaryTypographyProps={{
                                color: '#f44336',
                                fontWeight: 'medium'
                            }}
                        />
                    </ListItemButton>
                </Box>
            </Drawer>

            {/* Main content offset */}
            <Box
                sx={{
                    marginLeft: open ? `${DRAWER_WIDTH}px` : 0,
                    transition: 'margin-left 0.3s',
                    minHeight: '100vh'
                }}
            />
        </>
    );
}

export default Sidebar;
