let mongoose = require('mongoose');
let Schema = mongoose.Schema;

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