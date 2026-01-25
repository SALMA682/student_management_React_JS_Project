const mongoose = require("mongoose");
require("dotenv").config();

const uri =
  process.env.MONGODB_URI ||
  "mongodb+srv://hibahmadad12_db_user:ydJaQOYZUB6w4WAf@cluster0.xib1r7a.mongodb.net/student_management?retryWrites=true&w=majority";

// Importer les modèles
const {
  Student,
  Course,
  Grade,
  Professor,
  UE,
  Diploma,
  UEValidation,
  User,
} = require("../backend/model/schemas");
const bcrypt = require("bcryptjs");

// ====================================
// DONNÉES COMPLÈTES
// ====================================

// Utilisateurs (pour authentification)
const usersData = [
  {
    username: "admin",
    email: "admin@university.fr",
    password: "admin123",
    role: "admin",
    firstName: "Admin",
    lastName: "System",
  },
  {
    username: "scolarite",
    email: "scolarite@university.fr",
    password: "scolarite123",
    role: "scolarite",
    firstName: "Service",
    lastName: "Scolarité",
  },
];

// Professeurs
const professorsData = [
  {
    firstname: "Jean",
    lastname: "Dupont",
    email: "jean.dupont@university.fr",
    phone: "0123456789",
    specialization: "Mathématiques & Algorithmique",
  },
  {
    firstname: "Marie",
    lastname: "Martin",
    email: "marie.martin@university.fr",
    phone: "0123456790",
    specialization: "Base de Données",
  },
  {
    firstname: "Pierre",
    lastname: "Dubois",
    email: "pierre.dubois@university.fr",
    phone: "0123456791",
    specialization: "Développement Web",
  },
  {
    firstname: "Sophie",
    lastname: "Lemoine",
    email: "sophie.lemoine@university.fr",
    phone: "0123456792",
    specialization: "Intelligence Artificielle",
  },
  {
    firstname: "Marc",
    lastname: "Bernard",
    email: "marc.bernard@university.fr",
    phone: "0123456793",
    specialization: "Réseaux & Sécurité",
  },
  {
    firstname: "Julie",
    lastname: "Petit",
    email: "julie.petit@university.fr",
    phone: "0123456794",
    specialization: "Gestion de Projet",
  },
  {
    firstname: "Thomas",
    lastname: "Robert",
    email: "thomas.robert@university.fr",
    phone: "0123456795",
    specialization: "Architecture Logicielle",
  },
  {
    firstname: "Claire",
    lastname: "Moreau",
    email: "claire.moreau@university.fr",
    phone: "0123456796",
    specialization: "Cloud Computing",
  },
];

// Étudiants
const studentsData = [
  {
    id: 1,
    firstname: "Hiba",
    lastname: "Hmadad",
    promotion: "M2",
    address: {
      street: "123 Rue de la Paix",
      city: "Paris",
      zipCode: "75001",
      country: "France",
    },
  },
  {
    id: 2,
    firstname: "Salma",
    lastname: "Benali",
    promotion: "M2",
    address: {
      street: "456 Avenue des Champs",
      city: "Lyon",
      zipCode: "69001",
      country: "France",
    },
  },
  {
    id: 3,
    firstname: "Ahmed",
    lastname: "El Amrani",
    promotion: "M2",
    address: {
      street: "789 Boulevard Victor Hugo",
      city: "Marseille",
      zipCode: "13001",
      country: "France",
    },
  },
  {
    id: 4,
    firstname: "Fatima",
    lastname: "Zahra",
    promotion: "M2",
    address: {
      street: "321 Rue du Commerce",
      city: "Toulouse",
      zipCode: "31000",
      country: "France",
    },
  },
  {
    id: 5,
    firstname: "Youssef",
    lastname: "Alami",
    promotion: "M1",
    address: {
      street: "654 Avenue de la République",
      city: "Nice",
      zipCode: "06000",
      country: "France",
    },
  },
  {
    id: 6,
    firstname: "Amina",
    lastname: "Chahid",
    promotion: "M1",
    address: {
      street: "987 Rue Saint-Jacques",
      city: "Bordeaux",
      zipCode: "33000",
      country: "France",
    },
  },
  {
    id: 7,
    firstname: "Omar",
    lastname: "Benjelloun",
    promotion: "M1",
    address: {
      street: "147 Place de la Liberté",
      city: "Nantes",
      zipCode: "44000",
      country: "France",
    },
  },
  {
    id: 8,
    firstname: "Nadia",
    lastname: "Mansouri",
    promotion: "M1",
    address: {
      street: "258 Cours Lafayette",
      city: "Lille",
      zipCode: "59000",
      country: "France",
    },
  },
  {
    id: 9,
    firstname: "Karim",
    lastname: "Idrissi",
    promotion: "L3",
    address: {
      street: "369 Rue de Strasbourg",
      city: "Strasbourg",
      zipCode: "67000",
      country: "France",
    },
  },
  {
    id: 10,
    firstname: "Leila",
    lastname: "Tahiri",
    promotion: "L3",
    address: {
      street: "741 Avenue Jean Jaurès",
      city: "Rennes",
      zipCode: "35000",
      country: "France",
    },
  },
];

// Cours
const coursesData = [
  {
    name: "Algorithmique Avancée",
    code: "ALG301",
    description:
      "Étude des algorithmes complexes et structures de données avancées",
  },
  {
    name: "Base de Données Relationnelles",
    code: "BDD201",
    description: "Conception et gestion de bases de données SQL",
  },
  {
    name: "Développement Web Full Stack",
    code: "WEB401",
    description: "React, Node.js, Express et MongoDB",
  },
  {
    name: "Machine Learning",
    code: "ML501",
    description: "Introduction à l'apprentissage automatique",
  },
  {
    name: "Sécurité Informatique",
    code: "SEC301",
    description: "Cryptographie et sécurité des réseaux",
  },
  {
    name: "Gestion de Projet Agile",
    code: "GP201",
    description: "Scrum, Kanban et méthodologies agiles",
  },
  {
    name: "Architecture Microservices",
    code: "ARC401",
    description: "Conception d'applications distribuées",
  },
  {
    name: "Cloud Computing (AWS)",
    code: "CLD301",
    description: "Services cloud et déploiement",
  },
  {
    name: "DevOps & CI/CD",
    code: "DEV401",
    description: "Automatisation et intégration continue",
  },
  {
    name: "UX/UI Design",
    code: "UX201",
    description: "Design d'interfaces utilisateur",
  },
  {
    name: "Mobile Development",
    code: "MOB301",
    description: "Développement iOS et Android",
  },
  {
    name: "Big Data & Analytics",
    code: "BIG401",
    description: "Traitement de données massives",
  },
];

// UEs (Unités d'Enseignement)
const uesData = [
  {
    name: "UE1 - Informatique Fondamentale",
    code: "UE1-M2",
    promotion: "M2",
    creditPoints: 12,
    compensationEnabled: true,
    minAverageForValidation: 10,
    description: "Algorithmique et structures de données",
  },
  {
    name: "UE2 - Développement Logiciel",
    code: "UE2-M2",
    promotion: "M2",
    creditPoints: 15,
    compensationEnabled: true,
    minAverageForValidation: 10,
    description: "Web, Mobile et Architecture",
  },
  {
    name: "UE3 - Intelligence Artificielle",
    code: "UE3-M2",
    promotion: "M2",
    creditPoints: 10,
    compensationEnabled: true,
    minAverageForValidation: 10,
    description: "ML et Big Data",
  },
  {
    name: "UE4 - Base de Données",
    code: "UE1-M1",
    promotion: "M1",
    creditPoints: 8,
    compensationEnabled: true,
    minAverageForValidation: 10,
    description: "BDD relationnelles et NoSQL",
  },
  {
    name: "UE5 - Sécurité & Réseaux",
    code: "UE2-M1",
    promotion: "M1",
    creditPoints: 10,
    compensationEnabled: true,
    minAverageForValidation: 10,
    description: "Sécurité informatique et réseaux",
  },
  {
    name: "UE6 - Gestion de Projet",
    code: "UE3-M1",
    promotion: "M1",
    creditPoints: 6,
    compensationEnabled: true,
    minAverageForValidation: 10,
    description: "Méthodologies agiles",
  },
];

// Diplômes
const diplomasData = [
  { name: "Master MBDS (Méthodes Big Data et Sciences)" },
  { name: "Master Informatique Générale" },
  { name: "Licence Informatique" },
];

// Notes (à générer après création des étudiants et cours)
function generateGrades(students, courses) {
  const grades = [];
  students.forEach((student) => {
    // Chaque étudiant a entre 6 et 10 notes
    const numGrades = Math.floor(Math.random() * 5) + 6;
    const selectedCourses = courses
      .sort(() => 0.5 - Math.random())
      .slice(0, numGrades);

    selectedCourses.forEach((course) => {
      // Générer une note entre 8 et 18
      const baseGrade = Math.random() * 10 + 8;
      const grade = Math.round(baseGrade * 100) / 100;

      grades.push({
        student: student._id,
        course: course._id,
        grade: grade,
        date: new Date(
          2024,
          Math.floor(Math.random() * 12),
          Math.floor(Math.random() * 28) + 1
        ),
      });
    });
  });
  return grades;
}

// ====================================
// FONCTION DE SEED
// ====================================
async function seedDatabase() {
  try {
    await mongoose.connect(uri);
    console.log("✅ Connecté à MongoDB");

    // Vider toutes les collections
    await Student.deleteMany({});
    await Course.deleteMany({});
    await Grade.deleteMany({});
    await Professor.deleteMany({});
    await UE.deleteMany({});
    await Diploma.deleteMany({});
    await UEValidation.deleteMany({});
    await User.deleteMany({});
    console.log("🗑️  Toutes les collections vidées");

    // 1. Créer les utilisateurs (avec hash password)
    const hashedUsers = await Promise.all(
      usersData.map(async (user) => ({
        ...user,
        password: await bcrypt.hash(user.password, 10),
      }))
    );
    const users = await User.insertMany(hashedUsers);
    console.log(`✅ ${users.length} utilisateurs créés (admin, scolarite)`);

    // 2. Créer les professeurs
    const professors = await Professor.insertMany(professorsData);
    console.log(`✅ ${professors.length} professeurs insérés`);

    // Créer aussi des comptes User pour certains professeurs
    const professorUsers = await Promise.all(
      professors.slice(0, 3).map(async (prof) => ({
        username: prof.email.split("@")[0],
        email: prof.email,
        password: await bcrypt.hash("prof123", 10),
        role: "professor",
        firstName: prof.firstname,
        lastName: prof.lastname,
      }))
    );
    await User.insertMany(professorUsers);
    console.log(`✅ ${professorUsers.length} comptes professeurs créés`);

    // 3. Créer les étudiants
    const students = await Student.insertMany(studentsData);
    console.log(`✅ ${students.length} étudiants insérés`);

    // Créer des comptes User pour certains étudiants
    const studentUsers = await Promise.all(
      students.slice(0, 5).map(async (student) => ({
        username: `${student.firstname.toLowerCase()}.${student.lastname.toLowerCase()}`,
        email: `${student.firstname.toLowerCase()}.${student.lastname.toLowerCase()}@student.fr`,
        password: await bcrypt.hash("student123", 10),
        role: "student",
        firstName: student.firstname,
        lastName: student.lastname,
        studentId: student._id,
      }))
    );
    await User.insertMany(studentUsers);
    console.log(`✅ ${studentUsers.length} comptes étudiants créés`);

    // 4. Créer les cours (avec professeurs assignés)
    const coursesWithProfs = coursesData.map((course, index) => ({
      ...course,
      professor: professors[index % professors.length]._id,
      referentProfessor:
        professors[Math.floor(Math.random() * professors.length)]._id,
    }));
    const courses = await Course.insertMany(coursesWithProfs);
    console.log(`✅ ${courses.length} cours insérés avec professeurs`);

    // 5. Créer les UEs (avec cours associés)
    const uesWithCourses = [
      { ...uesData[0], courses: [courses[0]._id, courses[1]._id] }, // UE1-M2
      {
        ...uesData[1],
        courses: [courses[2]._id, courses[6]._id, courses[10]._id],
      }, // UE2-M2
      { ...uesData[2], courses: [courses[3]._id, courses[11]._id] }, // UE3-M2
      { ...uesData[3], courses: [courses[1]._id, courses[7]._id] }, // UE1-M1
      { ...uesData[4], courses: [courses[4]._id] }, // UE2-M1
      { ...uesData[5], courses: [courses[5]._id, courses[8]._id] }, // UE3-M1
    ];
    const ues = await UE.insertMany(uesWithCourses);
    console.log(`✅ ${ues.length} UEs insérées avec cours`);

    // 6. Créer les diplômes (avec UEs)
    const diplomasWithUEs = [
      {
        ...diplomasData[0],
        ues: ues.filter((ue) => ue.promotion === "M2").map((u) => u._id),
      }, // Master MBDS
      {
        ...diplomasData[1],
        ues: ues.filter((ue) => ue.promotion === "M1").map((u) => u._id),
      }, // Master Info
      { ...diplomasData[2], ues: [] }, // Licence
    ];
    const diplomas = await Diploma.insertMany(diplomasWithUEs);
    console.log(`✅ ${diplomas.length} diplômes insérés avec UEs`);

    // 7. Associer les diplômes aux étudiants
    await Student.updateMany({ promotion: "M2" }, { diploma: diplomas[0]._id });
    await Student.updateMany({ promotion: "M1" }, { diploma: diplomas[1]._id });
    await Student.updateMany({ promotion: "L3" }, { diploma: diplomas[2]._id });
    console.log(`✅ Diplômes associés aux étudiants`);

    // 8. Générer et insérer les notes
    const grades = generateGrades(students, courses);
    await Grade.insertMany(grades);
    console.log(`✅ ${grades.length} notes générées et insérées`);

    // 9. Calculer et créer les validations d'UE
    let validationCount = 0;
    for (const student of students) {
      for (const ue of ues) {
        // Vérifier si l'étudiant appartient à la promotion de l'UE
        if (student.promotion === ue.promotion) {
          // Récupérer les notes de l'étudiant pour les cours de cette UE
          const courseGrades = await Grade.find({
            student: student._id,
            course: { $in: ue.courses },
          }).populate("course");

          if (courseGrades.length > 0) {
            // Calculer la moyenne
            const average =
              courseGrades.reduce((sum, g) => sum + g.grade, 0) /
              courseGrades.length;

            // Vérifier si une note est éliminatoire
            const hasEliminatory = courseGrades.some(
              (g) => g.grade < (g.course.eliminatoryGrade / 100) * 20
            );

            // Valider l'UE si moyenne >= 10 et pas de note éliminatoire
            const isValidated =
              average >= ue.minAverageForValidation && !hasEliminatory;

            await UEValidation.create({
              student: student._id,
              ue: ue._id,
              averageGrade: Math.round(average * 100) / 100,
              isValidated: isValidated,
              hasEliminatoryGrade: hasEliminatory,
              courseGrades: courseGrades.map((g) => ({
                course: g.course._id,
                grade: g.grade,
                isEliminatory: g.grade < (g.course.eliminatoryGrade / 100) * 20,
              })),
              validationDate: isValidated ? new Date() : null,
            });
            validationCount++;
          }
        }
      }
    }
    console.log(`✅ ${validationCount} validations d'UE calculées`);

    console.log("\n🎉 ====================================");
    console.log("🎉 Base de données peuplée avec succès!");
    console.log("🎉 ====================================\n");
    console.log("📊 Résumé:");
    console.log(
      `   - ${
        users.length + professorUsers.length + studentUsers.length
      } comptes utilisateurs`
    );
    console.log(`   - ${professors.length} professeurs`);
    console.log(`   - ${students.length} étudiants`);
    console.log(`   - ${courses.length} cours`);
    console.log(`   - ${ues.length} UEs`);
    console.log(`   - ${diplomas.length} diplômes`);
    console.log(`   - ${grades.length} notes`);
    console.log(`   - ${validationCount} validations d'UE`);
    console.log("\n🔑 Comptes de test:");
    console.log("   Admin: admin / admin123");
    console.log("   Scolarité: scolarite / scolarite123");
    console.log("   Professeur: jean.dupont / prof123");
    console.log("   Étudiant: hiba.hmadad / student123");
    console.log("");

    process.exit(0);
  } catch (err) {
    console.error("❌ Erreur:", err);
    process.exit(1);
  }
}

seedDatabase();
