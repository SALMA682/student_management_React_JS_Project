import React from 'react';
import { Paper, Typography } from '@mui/material';

function AProposContent() {
  React.useEffect(() => {
    document.title = "À Propos - Student Management";
  }, []);
  return (
    <div className="content-fade-in">
      <Paper sx={{
        maxWidth: 800,
        margin: 'auto',
        padding: 4,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: 3
      }}>
        <Typography variant="h4" gutterBottom sx={{ color: 'primary.main', fontWeight: 600 }}>
          À propos
        </Typography>

        <Typography variant="body1" paragraph sx={{ color: 'text.primary', lineHeight: 1.8 }}>
          Application de gestion des notes développée avec React et Material UI dans le cadre du TD04-05.
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', marginTop: 3 }}>
          Fonctionnalités
        </Typography>

        <Typography variant="body1" component="div" sx={{ color: 'text.primary', lineHeight: 1.8 }}>
          <ul style={{ marginLeft: '20px' }}>
            <li>Menu dynamique avec navigation fluide</li>
            <li>Affichage des notes, étudiants et matières</li>
            <li>Recherche en temps réel</li>
            <li>Tri croissant/décroissant sur toutes les colonnes</li>
            <li>Pagination pour une meilleure navigation</li>
            <li>Animations et transitions</li>
            <li>Design moderne et responsive</li>
          </ul>
        </Typography>

        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', marginTop: 3 }}>
          Technologies utilisées
        </Typography>

        <Typography variant="body1" component="div" sx={{ color: 'text.primary', lineHeight: 1.8 }}>
          <ul style={{ marginLeft: '20px' }}>
            <li>React 18</li>
            <li>Material UI</li>
            <li>CSS3 avec animations</li>
            <li>JavaScript ES6+</li>
          </ul>
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ marginTop: 4, fontStyle: 'italic' }}>
          TD04-05 : Introduction à React - 2025
        </Typography>
      </Paper>
    </div>
  );
}

export default AProposContent;