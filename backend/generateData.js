const fs = require("fs");

// Génère des étudiants
const students = Array.from({ length: 30 }, (_, i) => ({
  id: 1000 + i,
  firstname: `Prenom${i + 1}`,
  lastname: `Nom${i + 1}`,
}));

// Génère des matières
const courses = [
  "Math 101",
  "Physics 505",
  "Chemistry 606",
  "History 303",
  "Biology 404",
  "English 202",
  "CS 707",
  "Philosophy 101",
  "Art 201",
  "Economics 301",
];

// Génère des notes aléatoires

function getRandomGrade() {
  // Génère une note réaliste sur 20, arrondie à 0.25 ou 0.5
  // Distribution : majorité entre 8 et 17, quelques extrêmes
  let base = Math.random();
  let grade;
  if (base < 0.05) {
    // Extrême bas (5 à 8)
    grade = 5 + Math.random() * 3;
  } else if (base > 0.95) {
    // Extrême haut (17 à 20)
    grade = 17 + Math.random() * 3;
  } else {
    // Majorité (8 à 17)
    grade = 8 + Math.random() * 9;
  }
  // Arrondi à 0.25 ou 0.5
  let arrondi = Math.random() < 0.5 ? 0.25 : 0.5;
  grade = Math.round(grade / arrondi) * arrondi;
  return Number(grade.toFixed(2));
}

const grades = [];
students.forEach((student) => {
  courses.forEach((course) => {
    if (Math.random() > 0.3) {
      // 70% de chances d'avoir une note
      grades.push({
        student: { ...student },
        course,
        grade: getRandomGrade(), // Note réaliste sur 20
        date: `2025-12-${Math.floor(Math.random() * 28) + 1}`,
      });
    }
  });
});

fs.writeFileSync("data.json", JSON.stringify(grades, null, 2));
console.log("✓ data.json généré avec des données aléatoires");
