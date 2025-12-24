let {Student, Grade} = require('../model/schemas');

function getAll(req, res) {
    let query = {};
    if (req.query.student) {
        query.student = req.query.student;
    }
    Grade.find(query).populate('student').populate('course').then((grades) => {
        res.send(grades);
    }).catch((err) => {
        res.send(err);
    });
}

function create(req, res) {
    let grade = new Grade();
    grade.student = req.body.student;
    grade.course = req.body.course;
    grade.grade = req.body.grade;
    grade.date = req.body.date || new Date();
    grade.save().then((savedGrade) => {
        res.json({message: `grade saved!`});
    }).catch((err) => {
        res.status(500).json({error: 'cant post grade', details: err.message});
    });
}

module.exports = {getAll, create};