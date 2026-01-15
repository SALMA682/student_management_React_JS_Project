// Script de test pour vérifier l'accès aux photos
// Exécutez ce fichier avec: node test-photo-access.js

const http = require("http");

const testUrls = [
  "http://localhost:8010/api/uploads/student-1768438543926-619742856.jpg",
  "http://localhost:8010/uploads/student-1768438543926-619742856.jpg",
];

console.log("🔍 Test d'accès aux photos...\n");

testUrls.forEach((url) => {
  http
    .get(url, (res) => {
      if (res.statusCode === 200) {
        console.log(`✅ ${url} - OK (Status: ${res.statusCode})`);
      } else {
        console.log(`❌ ${url} - ERREUR (Status: ${res.statusCode})`);
      }
    })
    .on("error", (e) => {
      console.log(`❌ ${url} - ERREUR: ${e.message}`);
    });
});
