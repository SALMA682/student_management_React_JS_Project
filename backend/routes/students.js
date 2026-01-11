let {Student, Grade} = require('../model/schemas');

function getAll(req, res) {
    Student.find().then((students) => {
        res.send(students);
    }).catch((err) => {
        res.send(err);
    });
}


function create(req, res) {
    // Check if id exists
    Student.findOne({id: req.body.id}).then(existing => {
        if (existing) {
            return res.status(400).json({error: 'ID already exists'});
        }
        let student = new Student();
        student.id = req.body.id;
        student.firstname = req.body.firstname;
        student.lastname = req.body.lastname;
        student.promotion = req.body.promotion;
        student.save().then(savedStudent => {
            // Save grades if provided
            const gradesToSave = req.body.grades && req.body.grades.filter(g => g.courseId && g.grade);
            
            if (gradesToSave && gradesToSave.length > 0) {
                const gradePromises = gradesToSave.map(g => {
                    let grade = new Grade();
                    grade.student = savedStudent._id;
                    grade.course = g.courseId;
                    grade.grade = g.grade;
                    grade.date = new Date();
                    console.log(`Creating grade: student=${savedStudent._id}, course=${g.courseId}, grade=${g.grade}`);
                    return grade.save();
                });
                Promise.all(gradePromises).then(() => {
                    console.log(`Student saved with ${gradePromises.length} grades`);
                    res.json({message: `student saved with id ${savedStudent.id}!`});
                }).catch(err => {
                    console.error('Grade save error:', err);
                    res.status(500).json({error: 'error saving grades', details: err.message});
                });
            } else {
                console.log(`Student saved with no grades`);
                res.json({message: `student saved with id ${savedStudent.id}!`});
            }
        }).catch(err => {
            console.error('Student save error:', err);
            res.status(500).json({error: 'cant post student', details: err.message});
        });
    }).catch(err => {
        console.error('ID check error:', err);
        res.status(500).json({error: 'error checking id', details: err.message});
    });
}

function update(req, res) {
    Student.findByIdAndUpdate(req.params.id, {
        id: req.body.id,
        firstname: req.body.firstname,
        lastname: req.body.lastname,
        promotion: req.body.promotion
    }, { new: true }).then(updatedStudent => {
        if (!updatedStudent) {
            return res.status(404).json({error: 'Student not found'});
        }
        // Update grades: first delete existing, then add new
        Grade.deleteMany({student: req.params.id}).then(() => {
            const gradesToSave = req.body.grades && req.body.grades.filter(g => g.courseId && g.grade);
            
            if (gradesToSave && gradesToSave.length > 0) {
                const gradePromises = gradesToSave.map(g => {
                    let grade = new Grade();
                    grade.student = req.params.id;
                    grade.course = g.courseId;
                    grade.grade = g.grade;
                    grade.date = new Date();
                    console.log(`Updating grade: student=${req.params.id}, course=${g.courseId}, grade=${g.grade}`);
                    return grade.save();
                });
                Promise.all(gradePromises).then(() => {
                    console.log(`Student updated with ${gradePromises.length} grades`);
                    res.json({message: `student updated with id ${updatedStudent.id}!`});
                }).catch(err => {
                    console.error('Grade update error:', err);
                    res.status(500).json({error: 'error updating grades', details: err.message});
                });
            } else {
                console.log(`Student updated with no grades`);
                res.json({message: `student updated with id ${updatedStudent.id}!`});
            }
        }).catch(err => {
            console.error('Grade delete error:', err);
            res.status(500).json({error: 'error deleting old grades', details: err.message});
        });
    }).catch(err => {
        console.error('Student update error:', err);
        res.status(500).json({error: 'cant update student', details: err.message});
    });
}

function remove(req, res) {
    Student.findByIdAndDelete(req.params.id).then(deletedStudent => {
        if (!deletedStudent) {
            return res.status(404).json({error: 'Student not found'});
        }
        // Delete associated grades
        Grade.deleteMany({student: req.params.id}).then(() => {
            res.json({message: `student deleted with id ${deletedStudent.id}!`});
        }).catch(err => {
            res.status(500).json({error: 'error deleting grades', details: err.message});
        });
    }).catch(err => {
        res.status(500).json({error: 'cant delete student', details: err.message});
    });
}

module.exports = {getAll, create, update, remove};
