let mongoose = require("mongoose");
let Schema = mongoose.Schema;

let StudentSchema = Schema({
  id: { type: Number, unique: true },
  firstname: String,
  lastname: String,
  email: { type: String, sparse: true, unique: true }, // Optional email, unique if provided
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // OneToOne reference to User
  diploma: { type: mongoose.Schema.Types.ObjectId, ref: 'Diploma' },
  promotion: String, // Promotion de l'étudiant (L1, L2, M1, etc.)
  diploma: { type: mongoose.Schema.Types.ObjectId, ref: "Diploma" },
  photo: { type: String, default: null },
  address: {
    street: { type: String, default: "" },
    city: { type: String, default: "" },
    zipCode: { type: String, default: "" },
    country: { type: String, default: "" },
  },
});

let student = mongoose.model("Student", StudentSchema);

// =======================
// PROFESSOR
// =======================
let ProfessorSchema = Schema({
  firstname: { type: String, required: true },
  lastname: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // OneToOne reference to User
  phone: { type: String, default: "" },
  specialization: { type: String, default: "" },
  photo: { type: String, default: null },
});

let Professor = mongoose.model("Professor", ProfessorSchema);

let courseSchema = Schema({
  name: String,
  code: String,
  ues: [{ type: mongoose.Schema.Types.ObjectId, ref: "UE" }],
  description: String,
  syllabus: String,
  prerequisites: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
  eliminatoryGrade: { type: Number, default: 30 }, // Note éliminatoire (sous 30/100)
  professor: { type: mongoose.Schema.Types.ObjectId, ref: "Professor" },
  referentProfessor: { type: mongoose.Schema.Types.ObjectId, ref: "Professor" },
});

let Course = mongoose.model("Course", courseSchema);

// Schéma pour Unité d'Enseignement (UE) - VERSION COMPLÈTE
let ueSchema = Schema({
  name: String,
  code: String,
  promotion: String, // Promotion concernée (ex: "L1", "L2", "M1", etc.)
  courses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }], // Matières de l'UE
  creditPoints: { type: Number, default: 3 }, // Crédits ECTS
  compensationEnabled: { type: Boolean, default: true }, // Permet la compensation entre matières
  minAverageForValidation: { type: Number, default: 50 }, // Moyenne minimale pour valider l'UE
  description: String,
  createdAt: { type: Date, default: Date.now },
});

let UE = mongoose.model("UE", ueSchema);

let diplomaSchema = Schema({
  name: { type: String, required: true },
  ues: [{ type: mongoose.Schema.Types.ObjectId, ref: "UE" }],
});

let Diploma = mongoose.model("Diploma", diplomaSchema);

let gradeSchema = Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
  grade: Number,
  date: Date,
});
let Grade = mongoose.model("Grade", gradeSchema);

// Schéma pour tracker la validation des UEs par étudiant
let ueValidationSchema = Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
  ue: { type: mongoose.Schema.Types.ObjectId, ref: "UE" },
  averageGrade: Number,
  isValidated: Boolean,
  hasEliminatoryGrade: Boolean, // True si une note éliminatoire est présente
  courseGrades: [
    {
      course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
      grade: Number,
      isEliminatory: Boolean,
    },
  ],
  validationDate: Date,
  createdAt: { type: Date, default: Date.now },
});

let UEValidation = mongoose.model("UEValidation", ueValidationSchema);

// Exports the modeles
module.exports = {
  Student: student,
  Course: Course,
  Grade: Grade,
  UE: UE,
  UEValidation: UEValidation,
  Diploma: Diploma,
  Professor: Professor,
};
