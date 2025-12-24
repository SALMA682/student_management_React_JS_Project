let mongoose = require('mongoose');
let Schema = mongoose.Schema;

let StudentSchema = Schema({
    id: Number,
    firstname: String,
    lastname: String,
});

let student = mongoose.model('Student', StudentSchema);

let courseSchema = Schema({
    name: String,
    code: String,
});

let Course = mongoose.model('Course', courseSchema);

let gradeSchema = Schema({
    student: {type: mongoose.Schema.Types.ObjectId, ref: 'Student'},
    course: {type: mongoose.Schema.Types.ObjectId, ref: 'Course'},
    grade: Number,
    date: Date,
});
let Grade = mongoose.model('Grade', gradeSchema);

let CounterSchema = Schema({
    _id: String,
    seq: Number,
});

let Counter = mongoose.model('Counter', CounterSchema);

StudentSchema.pre('save', function(next) {
    let doc = this;
    if (doc.id) return next();
    Counter.findById('studentId', function(err, counter) {
        if (err) return next(err);
        if (counter) {
            Counter.findByIdAndUpdate({_id: 'studentId'}, {$inc: {seq: 1}}, {new: true}, function(error, updatedCounter) {
                if (error) return next(error);
                doc.id = updatedCounter.seq;
                next();
            });
        } else {
            // Initialize counter
            student.findOne().sort({id: -1}).exec(function(err, lastStudent) {
                let startSeq = lastStudent ? lastStudent.id + 1 : 1;
                let newCounter = new Counter({_id: 'studentId', seq: startSeq});
                newCounter.save(function(err) {
                    if (err) return next(err);
                    doc.id = startSeq;
                    next();
                });
            });
        }
    });
});

// Exports the modeles
module.exports = {
    Student: student,
    Course: Course,
    Grade: Grade,
    Counter: Counter,
}
