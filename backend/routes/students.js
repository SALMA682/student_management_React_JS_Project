let { Student, Grade } = require('../model/schemas');

function getAll(req, res) {
    Student.find()
        .populate('diploma')
        .then((students) => {
            res.send(students);
        }).catch((err) => {
            res.send(err);
        });
}


function create(req, res) {
    // Check if id exists
    Student.findOne({ id: req.body.id }).then(existing => {
        if (existing) {
            return res.status(400).json({ error: 'ID already exists' });
        }
        let student = new Student();
        student.id = req.body.id;
        student.firstname = req.body.firstname;
        student.lastname = req.body.lastname;
        student.promotion = req.body.promotion;
        student.diploma = req.body.diploma || null;
        student.save().then(savedStudent => {
            // Save grades
            const gradePromises = req.body.grades.map(g => {
                let grade = new Grade();
                grade.student = savedStudent._id;
                grade.course = g.courseId;
                grade.grade = g.grade;
                grade.date = new Date();
                return grade.save();
            });
            Promise.all(gradePromises).then(() => {
                res.json({message: `student saved with id ${savedStudent.id}!`});
            }).catch(err => {
                res.status(500).json({error: 'error saving grades', details: err.message});
            });
        }).catch(err => {
            res.status(500).json({error: 'cant post student', details: err.message});
        });
    }).catch(err => {
        res.status(500).json({error: 'error checking id', details: err.message});
    });
}

function update(req, res) {
    Student.findByIdAndUpdate(req.params.id, {
        id: req.body.id,
        firstname: req.body.firstname,
        lastname: req.body.lastname,
        promotion: req.body.promotion,
        diploma: req.body.diploma || null
    }, { new: true }).then(updatedStudent => {
        if (!updatedStudent) {
            return res.status(404).json({ error: 'Student not found' });
        }
        // Update grades: first delete existing, then add new
        Grade.deleteMany({student: req.params.id}).then(() => {
            const gradePromises = req.body.grades.map(g => {
                let grade = new Grade();
                grade.student = req.params.id;
                grade.course = g.courseId;
                grade.grade = g.grade;
                grade.date = new Date();
                return grade.save();
            });
            Promise.all(gradePromises).then(() => {
                res.json({message: `student updated with id ${updatedStudent.id}!`});
            }).catch(err => {
                res.status(500).json({error: 'error updating grades', details: err.message});
            });
        }).catch(err => {
            res.status(500).json({error: 'error deleting old grades', details: err.message});
        });
    }).catch(err => {
        res.status(500).json({error: 'cant update student', details: err.message});
    });
}

function remove(req, res) {
    Student.findByIdAndDelete(req.params.id).then(deletedStudent => {
        if (!deletedStudent) {
            return res.status(404).json({ error: 'Student not found' });
        }
        // Delete associated grades
        Grade.deleteMany({ student: req.params.id }).then(() => {
            res.json({ message: `student deleted with id ${deletedStudent.id}!` });
        }).catch(err => {
            res.status(500).json({ error: 'error deleting grades', details: err.message });
        });
    }).catch(err => {
        res.status(500).json({ error: 'cant delete student', details: err.message });
    });
}

module.exports = { getAll, create, update, remove };
