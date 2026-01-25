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
let { verifyToken } = require("./middleware/authMiddleware");
let {
  validateStudent,
  validateCourse,
  validateGrade,
} = require("./middleware/validation");
let cors = require("cors");

let mongoose = require("mongoose");
mongoose.Promise = global.Promise;

// 📝 LOGGING TO FILE SYSTEM
const fs = require("fs");
const util = require("util");
const logFile = fs.createWriteStream(__dirname + "/server.log", { flags: "a" });
const logStdout = process.stdout;

console.log = function (d) {
  logFile.write(util.format(d) + "\n");
  logStdout.write(util.format(d) + "\n");
};

console.error = function (d) {
  logFile.write(util.format(d) + "\n");
  logStdout.write(util.format(d) + "\n");
};

// MongoDB connection
const uri =
  "mongodb+srv://hibahmadad12_db_user:ydJaQOYZUB6w4WAf@cluster0.xib1r7a.mongodb.net/student_management?retryWrites=true&w=majority";

mongoose.connect(uri).then(
  () => {
    console.log("✅ Connexion à la base OK");
  },
  (err) => {
    console.error("❌ Erreur de connexion:", err);
  }
);

// Configuration CORS
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);

      const allowedOrigins = [
        /^http:\/\/localhost:\d+$/,
        /^http:\/\/127\.0\.0\.1:\d+$/
      ];

      const isAllowed = allowedOrigins.some(regex => regex.test(origin));

      if (isAllowed) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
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

// Body parser
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// ✅ Servir les fichiers statiques (photos)
app.use("/api/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// JSON formatting
app.set("json spaces", 2);

let port = process.env.PORT || 8010;

// --- API Routes ---
const prefix = "/api";

// ✅ PUBLIC AUTH ROUTES
app.use(prefix + "/auth", authRoutes);

// ✅ PROTECTED ROUTES (TEMPORAIREMENT DÉSACTIVÉES POUR LE DÉVELOPPEMENT)
// Décommentez ces lignes pour activer l'authentification JWT
// app.use(prefix + "/students", verifyToken);
// app.use(prefix + "/courses", verifyToken);
// app.use(prefix + "/grades", verifyToken);
// app.use(prefix + "/professors", verifyToken);
// app.use(prefix + "/statistics", verifyToken);
// app.use(prefix + "/ues", verifyToken);
// app.use(prefix + "/diplomas", verifyToken);

// Students Routes
app
  .route(prefix + "/students")
  .get(student.getAll)
  .post(validateStudent, student.create);

app
  .route(prefix + "/students/:id")
  .get(student.getById)
  .put(validateStudent, student.update)
  .delete(student.remove);

// Courses Routes
app
  .route(prefix + "/courses")
  .get(course.getAll)
  .post(validateCourse, course.upload.single("syllabus"), course.create);

app
  .route(prefix + "/courses/:id")
  .get(course.getById)
  .put(validateCourse, course.upload.single("syllabus"), course.update)
  .delete(course.remove);

app.get(prefix + "/courses/:id/syllabus", course.downloadSyllabus);

// Grades Routes
app
  .route(prefix + "/grades")
  .get(grade.getAll)
  .post(validateGrade, grade.create);

app
  .route(prefix + "/grades/:id")
  .put(validateGrade, grade.update)
  .delete(grade.remove);

// Professors Routes
app
  .route(prefix + "/professors")
  .get(professor.getAll)
  .post(professor.create);

app
  .route(prefix + "/professors/:id")
  .get(professor.getById)
  .put(professor.update)
  .delete(professor.remove);

app.get(prefix + "/professors/:id/courses", professor.getCourses);

// Statistics Routes
app.use(prefix + "/statistics", statistics);

// UEs Routes
app
  .route(prefix + "/ues")
  .get(ues.getAll)
  .post(ues.create);

app
  .route(prefix + "/ues/:id")
  .get(ues.getById)
  .put(ues.update)
  .delete(ues.remove);

app.get(prefix + "/ues/:id/validations", ues.getValidations);
app.get(prefix + "/ues/promotion/:promotion", ues.getByPromotion);
app.post(prefix + "/validate-ue", ues.validateUEEndpoint);

// Diplomas Routes
app
  .route(prefix + "/diplomas")
  .get(diploma.getAll)
  .post(diploma.create);

app
  .route(prefix + "/diplomas/:id")
  .put(diploma.update)
  .delete(diploma.remove);

app.get(prefix + "/diplomas/student/:studentId", diploma.getStudentValidation);

// Root Route
app.get("/", (req, res) => {
  res.json({
    message: "API Student Management is running",
    version: "2.0.0",
    endpoints: {
      auth: prefix + "/auth",
      students: prefix + "/students",
      courses: prefix + "/courses",
      grades: prefix + "/grades",
      professors: prefix + "/professors",
      statistics: prefix + "/statistics",
      ues: prefix + "/ues",
      diplomas: prefix + "/diplomas",
    },
  });
});

// Start server
app.listen(port, "0.0.0.0", () => {
  console.log("🚀 VERSION: 2026-01-20_22:00");
  console.log("✅ Serveur démarré sur http://localhost:" + port);
  console.log("🔗 DB: student_management");
});

module.exports = app;
