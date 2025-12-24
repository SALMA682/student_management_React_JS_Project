const mongoose = require("mongoose");
require("dotenv").config();
const fs = require("fs");
const path = require("path");

const uri =
  process.env.MONGODB_URI ||
  "mongodb+srv://hibahmadad12_db_user:ydJaQOYZUB6w4WAf@cluster0.xib1r7a.mongodb.net/student_management?retryWrites=true&w=majority";

// Importer les modèles
const studentSchema = new mongoose.Schema({
  id: Number,
  firstname: String,
  lastname: String,
});

const courseSchema = new mongoose.Schema({
  id: Number,
  name: String,
  credits: Number,
});

const gradeSchema = new mongoose.Schema({
  student: {
    _id: mongoose.Schema.Types.ObjectId,
    id: Number,
    firstname: String,
    lastname: String,
  },
  course: {
    _id: mongoose.Schema.Types.ObjectId,
    id: Number,
    name: String,
  },
  grade: Number,
  date: String,
});

const Student = mongoose.model("Student", studentSchema);
const Course = mongoose.model("Course", courseSchema);
const Grade = mongoose.model("Grade", gradeSchema);

// Charger les données du data.json
const dataPath = path.join(__dirname, "../data.json");
const gradesData = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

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
    });
  }

  const courseName = entry.course;
  if (!coursesMap.has(courseName)) {
    coursesMap.set(courseName, {
      id: coursesMap.size + 1,
      name: courseName,
      credits: 3,
    });
  }
});

const studentsArray = Array.from(studentsMap.values());
const coursesArray = Array.from(coursesMap.values());

async function seedDatabase() {
  try {
    await mongoose.connect(uri, {});
    console.log("Connecté à MongoDB");

    // Vider les collections
    await Student.deleteMany({});
    await Course.deleteMany({});
    await Grade.deleteMany({});
    console.log("Collections vidées");

    // Ajouter les étudiants
    const students = await Student.insertMany(studentsArray);
    console.log(`${students.length} étudiants ajoutés`);

    // Ajouter les cours
    const courses = await Course.insertMany(coursesArray);
    console.log(`${courses.length} cours ajoutés`);

    // Créer une map pour accéder rapidement aux _id
    const studentById = new Map();
    students.forEach((s) => studentById.set(s.id, s));

    const courseByName = new Map();
    courses.forEach((c) => courseByName.set(c.name, c));

    // Ajouter les notes
    const gradesArray = gradesData.map((entry) => {
      const student = studentById.get(entry.student.id);
      const course = courseByName.get(entry.course);

      return {
        student: {
          _id: student._id,
          id: student.id,
          firstname: student.firstname,
          lastname: student.lastname,
        },
        course: {
          _id: course._id,
          id: course.id,
          name: course.name,
        },
        grade: entry.grade,
        date: entry.date,
      };
    });

    const grades = await Grade.insertMany(gradesArray);
    console.log(`${grades.length} notes ajoutées`);

    console.log("✓ Base de données peuplée avec succès!");
    process.exit(0);
  } catch (err) {
    console.error("Erreur:", err);
    process.exit(1);
  }
}

seedDatabase();
