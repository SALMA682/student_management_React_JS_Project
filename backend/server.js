let express = require("express");
let app = express();
let bodyParser = require("body-parser");
let path = require("path");
let student = require("./routes/students");
let course = require("./routes/courses");
let grade = require("./routes/grades");
<<<<<<< HEAD
let professor = require("./routes/professors"); // ✅ Ajouter cette ligne
let statistics = require("./routes/statistics");
=======
let statistics = require("./routes/statistics");
let ues = require("./routes/ues");
let diploma = require("./routes/diplomas");
>>>>>>> origin/master
let cors = require("cors");

let mongoose = require("mongoose");
mongoose.Promise = global.Promise;

const uri =
  process.env.MONGODB_URI ||
  "mongodb+srv://hibahmadad12_db_user:ydJaQOYZUB6w4WAf@cluster0.xib1r7a.mongodb.net/student_management?retryWrites=true&w=majority";

const options = {};

mongoose.connect(uri, options).then(
  () => {
<<<<<<< HEAD
    console.log("✅ Connexion à la base OK");
  },
  (err) => {
    console.log("❌ Erreur de connexion: ", err);
=======
    console.log("Connexion à la base OK");
  },
  (err) => {
    console.log("Erreur de connexion: ", err);
>>>>>>> origin/master
  }
);

// Configuration CORS
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization']
}));

// Pour les formulaires
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

<<<<<<< HEAD
// ✅ SERVIR LES FICHIERS STATIQUES (photos) AVEC /api/uploads
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));

=======
>>>>>>> origin/master
// Pour formater le JSON de manière lisible
app.set("json spaces", 2);

let port = process.env.PORT || 8010;

<<<<<<< HEAD
// --- Routes API ---
const prefix = "/api";

app.route(prefix + "/students")
  .get(student.getAll)
  .post(student.create);

app.route(prefix + "/students/:id")
  .put(student.update)
  .delete(student.remove);

app.route(prefix + "/courses")
  .get(course.getAll)
  .post(course.create);

app.route(prefix + "/courses/:id")
  .put(course.update)
  .delete(course.remove);

app.route(prefix + "/grades")
  .get(grade.getAll)
  .post(grade.create);

app.route(prefix + "/grades/:id")
  .put(grade.update)
  .delete(grade.remove);

// ✅ Routes Professeurs
app.route(prefix + "/professors")
  .get(professor.getAll)
  .post(professor.create);

app.route(prefix + "/professors/:id")
  .get(professor.getById)
  .put(professor.update)
  .delete(professor.remove);

app.route(prefix + "/professors/:id/courses")
  .get(professor.getCourses);

app.use(prefix + "/statistics", statistics);

// --- Route de test ---
app.get('/', (req, res) => {
  res.json({ 
=======
// les routes API
const prefix = "/api";

app
  .route(prefix + "/students")
  .get(student.getAll)
  .post(student.create);

app
  .route(prefix + "/students/:id")
  .put(student.update)
  .delete(student.remove);

app
  .route(prefix + "/courses")
  .get(course.getAll)
  .post(course.upload.single('syllabus'), course.create);

app
  .route(prefix + "/courses/:id")
  .put(course.upload.single('syllabus'), course.update)
  .delete(course.remove);

app.get(prefix + "/courses/:id/syllabus", course.downloadSyllabus);

app
  .route(prefix + "/grades")
  .get(grade.getAll)
  .post(grade.create);
app
  .route(prefix + "/grades/:id")
  .put(grade.update)
  .delete(grade.remove);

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

app
  .route(prefix + "/ues/:id/validations")
  .get(ues.getValidations);

app
  .route(prefix + "/ues/promotion/:promotion")
  .get(ues.getByPromotion);

app
  .route(prefix + "/validate-ue")
  .post(ues.validateUEEndpoint);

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
app.get('/', (req, res) => {
  res.json({
>>>>>>> origin/master
    message: 'API Student Management is running',
    endpoints: {
      students: prefix + '/students',
      courses: prefix + '/courses',
<<<<<<< HEAD
      grades: prefix + '/grades',
      professors: prefix + '/professors'
=======
      grades: prefix + '/grades'
>>>>>>> origin/master
    }
  });
});

<<<<<<< HEAD
// --- Démarrage serveur ---
app.listen(port, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${port}`);
=======
// On démarre le serveur
app.listen(port, "0.0.0.0", () => {
  console.log("Serveur démarré sur http://localhost:" + port);
>>>>>>> origin/master
});

module.exports = app;