import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

function Home() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const jours = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const mois = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

  const jour = jours[currentTime.getDay()];
  const moisNom = mois[currentTime.getMonth()];
  const annee = currentTime.getFullYear();
  const heure = String(currentTime.getHours()).padStart(2, '0');
  const minute = String(currentTime.getMinutes()).padStart(2, '0');
  const seconde = String(currentTime.getSeconds()).padStart(2, '0');

  return (
    <Box className="home-container" sx={{ p: 4, textAlign: 'center', bgcolor: 'background.default', minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Typography variant="h1" sx={{
        fontWeight: 'bold',
        fontSize: { xs: '3rem', md: '5rem' },
        color: 'primary.main',
        mb: 2
      }}>
        Bienvenue
      </Typography>

      <Paper elevation={4} sx={{
        p: 4,
        borderRadius: 4,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        maxWidth: 600
      }}>
        <AccessTimeIcon sx={{ fontSize: 40, color: 'primary.main' }} />
        <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 500 }}>
          {jour} {currentTime.getDate()} {moisNom} {annee}
        </Typography>
        <Typography variant="h3" sx={{
          fontFamily: 'monospace',
          color: 'primary.main',
          fontWeight: 'bold',
          letterSpacing: 2
        }}>
          {heure}:{minute}:{seconde}
        </Typography>
      </Paper>
    </Box>
  );
}

export default Home;
