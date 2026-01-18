let mongoose = require('mongoose');
let Schema = mongoose.Schema;

let StudentSchema = Schema({
    id: { type: Number, unique: true },
    firstname: String,
    lastname: String,
    email: { type: String, sparse: true, unique: true }, // Optional email, unique if provided
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // OneToOne reference to User
    diploma: { type: mongoose.Schema.Types.ObjectId, ref: 'Diploma' },
});

let student = mongoose.model('Student', StudentSchema);

let courseSchema = Schema({
    name: String,
    code: String,
    description: String,
    syllabus: String,
    prerequisites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    eliminatoryGrade: { type: Number, default: 0 },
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

// Exports the modeles
module.exports = {
    Student: student,
    Course: Course,
    Grade: Grade,
    Diploma: Diploma,
}