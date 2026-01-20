let express = require("express");
let app = express();
let bodyParser = require("body-parser");
let path = require("path");
let student = require("./routes/students");
let course = require("./routes/courses");
let grade = require("./routes/grades");
let professor = require("./routes/professors");
let statistics = require("./routes/statistics");
let ues = require("./routes/ues");
let diploma = require("./routes/diplomas");
let authRoutes = require("./routes/auth");
let { verifyToken, checkRole } = require("./middleware/authMiddleware");
let { validateStudent, validateCourse, validateGrade, validateAuth } = require("./middleware/validation");
let cors = require("cors");

let mongoose = require("mongoose");
mongoose.Promise = global.Promise;

// 📝 LOGGING TO FILE SYSTEM
const fs = require('fs');
const util = require('util');
const logFile = fs.createWriteStream(__dirname + '/server.log', { flags: 'a' });
const logStdout = process.stdout;

console.log = function (d) { //
  logFile.write(util.format(d) + '\n');
  logStdout.write(util.format(d) + '\n');
};

console.error = function (d) { //
  logFile.write(util.format(d) + '\n');
  logStdout.write(util.format(d) + '\n');
};

// Direct MongoDB connection
const uri = "mongodb+srv://hibahmadad12_db_user:ydJaQOYZUB6w4WAf@cluster0.xib1r7a.mongodb.net/student_management?retryWrites=true&w=majority";

const options = {};

mongoose.connect(uri, options).then(
  () => {
    console.log("✅ Connexion à la base OK");
  },
  (err) => {
    console.log("❌ Erreur de connexion: ", err);
  }
);

// Configuration CORS
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
    allowedHeaders: [
      "Origin",
      "X-Requested-With",
      "Content-Type",
      "Accept",
      "Authorization",
    ],
  })
);

// Pour les formulaires
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// ✅ SERVIR LES FICHIERS STATIQUES (photos) AVEC /api/uploads ET /uploads
app.use("/api/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Servir les fichiers HTML de test
app.use(express.static(__dirname));

// Pour formater le JSON de manière lisible// Pour formater le JSON de manière lisible
app.set("json spaces", 2);

let port = process.env.PORT || 8010;

// --- Routes API ---
const prefix = "/api";

// ✅ PUBLIC AUTH ROUTES - MUST BE FIRST, BEFORE ANY PROTECTION
app.use(prefix + "/auth", authRoutes);

// ✅ PROTECTED ROUTES - Apply verifyToken to all routes except /auth
app.use(prefix + "/students", verifyToken);
app.use(prefix + "/courses", verifyToken);
app.use(prefix + "/grades", verifyToken);
app.use(prefix + "/statistics", verifyToken);
app.use(prefix + "/diplomas", verifyToken);

app
  .route(prefix + "/students")
  .get(student.getAll)
  .post(student.create);

app
  .route(prefix + "/students/:id")
  .get(student.getById)
  .put(student.update)
  .delete(student.remove);

app
  .route(prefix + "/courses")
  .get(course.getAll)
  .post(course.upload.single('syllabus'), course.create);

app
  .route(prefix + "/courses/:id")
app
  .route(prefix + "/courses")
  .get(course.getAll)
  .post(validateCourse, course.upload.single('syllabus'), course.create);

app
  .route(prefix + "/courses/:id")
  .get(course.getById)
  .put(validateCourse, course.upload.single('syllabus'), course.update)
  .delete(course.remove);

app.get(prefix + "/courses/:id/syllabus", course.downloadSyllabus);

app
  .route(prefix + "/courses/:id")
  .put(course.update)
  .delete(course.remove);

app
  .route(prefix + "/grades")
  .get(grade.getAll)
  .post(validateGrade, grade.create);
app
  .route(prefix + "/grades/:id")
  .put(validateGrade, grade.update)
  .delete(grade.remove);

// ✅ Routes Professeurs
app
  .route(prefix + "/professors")
  .get(professor.getAll)
  .post(professor.create);

app
  .route(prefix + "/professors/:id")
  .get(professor.getById)
  .put(professor.update)
  .delete(professor.remove);

app.route(prefix + "/professors/:id/courses").get(professor.getCourses);

app.use(prefix + "/statistics", statistics);

// --- Route de test ---
app.get("/", (req, res) => {
  res.json({ message: "API is running" });
});

// ❌ SUPPRIMÉ: const prefix = "/api"; (était dupliqué)

app
  .route(prefix + "/courses")
  .get(course.getAll)
  .post(course.upload.single("syllabus"), course.create);

app
  .route(prefix + "/courses/:id")
  .put(course.upload.single("syllabus"), course.update)
  .delete(course.remove);

app.get(prefix + "/courses/:id/syllabus", course.downloadSyllabus);

app.use(prefix + "/statistics", statistics);

app
  .route(prefix + "/ues")
  .get(ues.getAll)
  .post(ues.create);

app
  .route(prefix + "/ues/:id")
  .get(ues.getById)
  .put(ues.update)
  .delete(ues.remove);

app.route(prefix + "/ues/:id/validations").get(ues.getValidations);

app.route(prefix + "/ues/promotion/:promotion").get(ues.getByPromotion);

app.route(prefix + "/validate-ue").post(ues.validateUEEndpoint);

app
  .route(prefix + "/diplomas")
  .get(diploma.getAll)
  .post(diploma.create);

app
  .route(prefix + "/diplomas/:id")
  .put(diploma.update)
  .delete(diploma.remove);

app.get(prefix + "/diplomas/student/:studentId", diploma.getStudentValidation);

// Route de test
app.get("/", (req, res) => {
  res.json({
    message: "API Student Management is running",
    endpoints: {
      students: prefix + "/students",
      courses: prefix + "/courses",
      grades: prefix + "/grades",
      professors: prefix + "/professors", // ✅ AJOUTÉ: virgule manquante
      grades: prefix + "/grades",
    },
  });
});

// On démarre le serveur
app.listen(port, "0.0.0.0", () => {
  console.log("✅ Serveur démarré sur http://localhost:" + port);
  console.log("🔗 DB URI: " + uri.substring(0, 20) + "...");
});

module.exports = app;
