let mongoose = require('mongoose');
let Schema = mongoose.Schema;

<<<<<<< HEAD
/* =======================
   STUDENT
======================= */
let StudentSchema = new Schema({
    id: { 
        type: Number, 
        unique: true, 
        required: true 
    },
    firstname: { 
        type: String, 
        required: true 
    },
    lastname: { 
        type: String, 
        required: true 
    },
    photo: { 
        type: String, 
        default: null // ex: /uploads/student-123456.jpg
    },
    // ✅ Champ adresse
    address: {
        street: { 
            type: String, 
            default: '' 
        },
        city: { 
            type: String, 
            default: '' 
        },
        zipCode: { // ✅ Correction: zipCode au lieu de postalCode
            type: String, 
            default: '' 
        },
        country: { 
            type: String, 
            default: '' 
        }
    }
});

let Student = mongoose.model('Student', StudentSchema);

/* =======================
   PROFESSOR (✅ NOUVEAU)
======================= */
let ProfessorSchema = new Schema({
    firstname: { 
        type: String, 
        required: true 
    },
    lastname: { 
        type: String, 
        required: true 
    },
    email: { 
        type: String, 
        required: true,
        unique: true
    },
    phone: { 
        type: String, 
        default: '' 
    },
    specialization: { 
        type: String, 
        default: '' 
    },
    photo: { 
        type: String, 
        default: null 
    }
});

let Professor = mongoose.model('Professor', ProfessorSchema);

/* =======================
   COURSE
======================= */
let CourseSchema = new Schema({
    name: { 
        type: String, 
        required: true 
    },
    code: { 
        type: String, 
        required: true,
        unique: true
    },
    credits: { 
        type: Number, 
        default: 3 
    },
    // ✅ Références aux professeurs
    professor: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Professor' // Professeur qui enseigne le cours
    },
    referentProfessor: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Professor' // Professeur référent du cours
    }
});

let Course = mongoose.model('Course', CourseSchema);

/* =======================
   GRADE
======================= */
let GradeSchema = new Schema({
    student: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Student',
        required: true
    },
    course: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Course',
        required: true
    },
    grade: { 
        type: Number,
        required: true,
        min: 0,
        max: 20
    },
    date: { 
        type: Date,
        default: Date.now
    }
});

let Grade = mongoose.model('Grade', GradeSchema);

/* =======================
   EXPORTS
======================= */
module.exports = {
    Student,
    Professor, // ✅ Ajouté
    Course,
    Grade
};
=======
let StudentSchema = Schema({
    id: { type: Number, unique: true },
    firstname: String,
    lastname: String,
    promotion: String, // Promotion de l'étudiant (L1, L2, M1, etc.)
    diploma: { type: mongoose.Schema.Types.ObjectId, ref: 'Diploma' },
});

let student = mongoose.model('Student', StudentSchema);

let courseSchema = Schema({
    name: String,
    code: String,
    ues: [{type: mongoose.Schema.Types.ObjectId, ref: 'UE'}],
    description: String,
    syllabus: String,
    prerequisites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    eliminatoryGrade: { type: Number, default: 30 }, // Note éliminatoire (sous 30/100)
});

let Course = mongoose.model('Course', courseSchema);

let ueSchema = Schema({
    name: String,
    courses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }]
});

let diplomaSchema = Schema({
    name: { type: String, required: true },
    ues: [ueSchema]
});

let Diploma = mongoose.model('Diploma', diplomaSchema);

let gradeSchema = Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    grade: Number,
    date: Date,
});
let Grade = mongoose.model('Grade', gradeSchema);

// Schéma pour Unité d'Enseignement (UE)
let ueSchema = Schema({
    name: String,
    code: String,
    promotion: String, // Promotion concernée (ex: "L1", "L2", "M1", etc.)
    courses: [{type: mongoose.Schema.Types.ObjectId, ref: 'Course'}], // Matières de l'UE
    creditPoints: { type: Number, default: 3 }, // Crédits ECTS
    compensationEnabled: { type: Boolean, default: true }, // Permet la compensation entre matières
    minAverageForValidation: { type: Number, default: 50 }, // Moyenne minimale pour valider l'UE
    description: String,
    createdAt: { type: Date, default: Date.now },
});

let UE = mongoose.model('UE', ueSchema);

// Schéma pour tracker la validation des UEs par étudiant
let ueValidationSchema = Schema({
    student: {type: mongoose.Schema.Types.ObjectId, ref: 'Student'},
    ue: {type: mongoose.Schema.Types.ObjectId, ref: 'UE'},
    averageGrade: Number,
    isValidated: Boolean,
    hasEliminatoryGrade: Boolean, // True si une note éliminatoire est présente
    courseGrades: [{
        course: {type: mongoose.Schema.Types.ObjectId, ref: 'Course'},
        grade: Number,
        isEliminatory: Boolean,
    }],
    validationDate: Date,
    createdAt: { type: Date, default: Date.now },
});

let UEValidation = mongoose.model('UEValidation', ueValidationSchema);

// Exports the modeles
module.exports = {
    Student: student,
    Course: Course,
    Grade: Grade,
    UE: UE,
    UEValidation: UEValidation,
    Diploma: Diploma,
}
>>>>>>> origin/master
