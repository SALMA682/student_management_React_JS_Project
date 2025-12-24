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

module.exports = {getAll, create};
