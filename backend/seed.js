const mongoose = require("mongoose");
require("dotenv").config();
const fs = require("fs");
const path = require("path");

const uri =
  process.env.MONGODB_URI ||
  "mongodb+srv://hibahmadad12_db_user:ydJaQOYZUB6w4WAf@cluster0.xib1r7a.mongodb.net/student_management?retryWrites=true&w=majority";

// Importer les modèles
<<<<<<< HEAD
const { Student, Course, Grade, Professor } = require("./model/schemas");
=======
const { Student, Course, Grade } = require('./model/schemas');
>>>>>>> origin/master

// Charger les données du data.json
const dataPath = path.join(__dirname, "../data.json");
const gradesData = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

<<<<<<< HEAD
// Données des professeurs
const professorsData = [
  {
    firstname: "Jean",
    lastname: "Dupont",
    email: "jean.dupont@universite.fr",
    phone: "0123456789",
    specialization: "Mathématiques",
  },
  {
    firstname: "Marie",
    lastname: "Martin",
    email: "marie.martin@universite.fr",
    phone: "0123456790",
    specialization: "Physique",
  },
  {
    firstname: "Pierre",
    lastname: "Dubois",
    email: "pierre.dubois@universite.fr",
    phone: "0123456791",
    specialization: "Chimie",
  },
  {
    firstname: "Sophie",
    lastname: "Lemoine",
    email: "sophie.lemoine@universite.fr",
    phone: "0123456792",
    specialization: "Informatique",
  },
  {
    firstname: "Marc",
    lastname: "Bernard",
    email: "marc.bernard@universite.fr",
    phone: "0123456793",
    specialization: "Histoire",
  },
  {
    firstname: "Julie",
    lastname: "Petit",
    email: "julie.petit@universite.fr",
    phone: "0123456794",
    specialization: "Anglais",
  },
];

// Données des adresses
const addresses = [
  {
    street: "123 Rue de la Paix",
    city: "Paris",
    zipCode: "75001",
    country: "France",
  },
  {
    street: "456 Avenue des Champs",
    city: "Lyon",
    zipCode: "69001",
    country: "France",
  },
  {
    street: "789 Boulevard Victor Hugo",
    city: "Marseille",
    zipCode: "13001",
    country: "France",
  },
  {
    street: "321 Rue du Commerce",
    city: "Toulouse",
    zipCode: "31000",
    country: "France",
  },
  {
    street: "654 Avenue de la République",
    city: "Nice",
    zipCode: "06000",
    country: "France",
  },
  {
    street: "987 Rue Saint-Jacques",
    city: "Bordeaux",
    zipCode: "33000",
    country: "France",
  },
  {
    street: "147 Place de la Liberté",
    city: "Nantes",
    zipCode: "44000",
    country: "France",
  },
  {
    street: "258 Cours Lafayette",
    city: "Lille",
    zipCode: "59000",
    country: "France",
  },
  {
    street: "369 Rue de Strasbourg",
    city: "Strasbourg",
    zipCode: "67000",
    country: "France",
  },
  {
    street: "741 Avenue Jean Jaurès",
    city: "Rennes",
    zipCode: "35000",
    country: "France",
  },
];

=======
>>>>>>> origin/master
// Extraire les étudiants et cours uniques
const studentsMap = new Map();
const coursesMap = new Map();

gradesData.forEach((entry) => {
  const studentId = entry.student.id;
  if (!studentsMap.has(studentId)) {
    studentsMap.set(studentId, {
      id: studentId,
      firstname: entry.student.firstname,
      lastname: entry.student.lastname,
<<<<<<< HEAD
      address: addresses[Math.floor(Math.random() * addresses.length)], // ✅ Ajouter une adresse aléatoire
=======
>>>>>>> origin/master
    });
  }

  const courseName = entry.course;
  if (!coursesMap.has(courseName)) {
    coursesMap.set(courseName, {
      name: courseName,
      code: `C${coursesMap.size + 1}`,
    });
  }
});

const studentsArray = Array.from(studentsMap.values());
const coursesArray = Array.from(coursesMap.values());

async function seedDatabase() {
  try {
    await mongoose.connect(uri, {});
<<<<<<< HEAD
    console.log("✅ Connecté à MongoDB");
=======
    console.log("Connecté à MongoDB");
>>>>>>> origin/master

    // Vider les collections
    await Student.deleteMany({});
    await Course.deleteMany({});
    await Grade.deleteMany({});
<<<<<<< HEAD
    await Professor.deleteMany({});
    console.log("🗑️  Collections vidées");

    // Créer les professeurs
    const professors = await Professor.insertMany(professorsData);
    console.log(`✅ ${professors.length} professeurs insérés`);

    // Ajouter les étudiants avec adresses
    const students = await Student.insertMany(studentsArray);
    console.log(`✅ ${students.length} étudiants ajoutés avec adresses`);

    // Ajouter les cours avec professeurs assignés
    const coursesWithProfessors = coursesArray.map((course, index) => ({
      ...course,
      professor: professors[index % professors.length]._id, // ✅ Professeur qui enseigne
      referentProfessor:
        professors[Math.floor(Math.random() * professors.length)]._id, // ✅ Professeur référent
    }));

    const courses = await Course.insertMany(coursesWithProfessors);
    console.log(`✅ ${courses.length} cours ajoutés avec professeurs`);
=======
    console.log("Collections vidées");

    // Ajouter les étudiants
    const students = await Student.insertMany(studentsArray);
    console.log(`${students.length} étudiants ajoutés`);

    // Ajouter les cours
    const courses = await Course.insertMany(coursesArray);
    console.log(`${courses.length} cours ajoutés`);
>>>>>>> origin/master

    // Créer une map pour accéder rapidement aux _id
    const studentById = new Map();
    students.forEach((s) => studentById.set(s.id, s));

    const courseByName = new Map();
    courses.forEach((c) => courseByName.set(c.name, c));

<<<<<<< HEAD
    // Ajouter les notes (normaliser les notes entre 0 et 20)
=======
    // Ajouter les notes
>>>>>>> origin/master
    const gradesArray = gradesData.map((entry) => {
      const student = studentById.get(entry.student.id);
      const course = courseByName.get(entry.course);

<<<<<<< HEAD
      // Si la note est > 20, on la normalise (probablement une note sur 100)
      let normalizedGrade = entry.grade;
      if (normalizedGrade > 20) {
        normalizedGrade = (normalizedGrade / 100) * 20;
      }
      // Arrondir à 2 décimales et s'assurer que c'est entre 0 et 20
      normalizedGrade = Math.min(
        20,
        Math.max(0, Math.round(normalizedGrade * 100) / 100)
      );

      return {
        student: student._id,
        course: course._id,
        grade: normalizedGrade,
=======
      return {
        student: student._id,
        course: course._id,
        grade: entry.grade,
>>>>>>> origin/master
        date: new Date(entry.date),
      };
    });

    const grades = await Grade.insertMany(gradesArray);
<<<<<<< HEAD
    console.log(`✅ ${grades.length} notes ajoutées`);

    console.log("🎉 Base de données peuplée avec succès!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Erreur:", err);
=======
    console.log(`${grades.length} notes ajoutées`);

    console.log("✓ Base de données peuplée avec succès!");
    process.exit(0);
  } catch (err) {
    console.error("Erreur:", err);
>>>>>>> origin/master
    process.exit(1);
  }
}

seedDatabase();
