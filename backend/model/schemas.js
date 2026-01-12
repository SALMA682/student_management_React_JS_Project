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
    // ✅ NOUVEAU: Champ adresse
    address: {
        street: { 
            type: String, 
            default: '' 
        },
        city: { 
            type: String, 
            default: '' 
        },
        postalCode: { 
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
   COURSE
======================= */
let CourseSchema = new Schema({
    name: String,
    code: String
});

let Course = mongoose.model('Course', CourseSchema);

/* =======================
   GRADE
======================= */
let GradeSchema = new Schema({
    student: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Student' 
    },
    course: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Course' 
    },
    grade: Number,
    date: Date
});

let Grade = mongoose.model('Grade', GradeSchema);

/* =======================
   EXPORTS
======================= */
module.exports = {
    Student,
    Course,
    Grade
};