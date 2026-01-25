import React from 'react';
import { useState, useEffect } from 'react';

function Footer() {
  const annee = new Date().getFullYear();
  const prenom1 = "Hiba";
  const nom1 = "Hmadad";
  const prenom2 = "Salma";
  const nom2 = "Ighirouaiour";
  const prenom3 = "Jaafar";
  const nom3 = "Amadiaz";

  return (
    <footer style={{
      textAlign: 'center',
      marginTop: '40px',
      padding: '10px 0',
      borderTop: '1px solid #ccc'
    }}>
      © {annee} - {prenom1}.{nom1} & {prenom2}.{nom2} & {prenom3}.{nom3}, Tous droits réservés.
    </footer>
  );
}

export default Footer;