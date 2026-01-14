<<<<<<< HEAD
let {Student, Grade} = require('../model/schemas');
let multer = require('multer');
let path = require('path');
let fs = require('fs');

// ✅ CONFIGURATION MULTER POUR L'UPLOAD DE PHOTOS
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = './uploads/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'student-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed!'), false);
    }
};

const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
});

function getAll(req, res) {
    Student.find().then((students) => {
        res.send(students);
    }).catch((err) => {
        res.send(err);
    });
}

function create(req, res) {
    upload.single('photo')(req, res, function(err) {
        if (err) {
            return res.status(400).json({error: err.message});
        }

        Student.findOne({id: req.body.id}).then(existing => {
            if (existing) {
                if (req.file) {
                    fs.unlinkSync(req.file.path);
                }
                return res.status(400).json({error: 'ID already exists'});
            }

            let student = new Student();
            student.id = req.body.id;
            student.firstname = req.body.firstname;
            student.lastname = req.body.lastname;
            
            if (req.file) {
                student.photo = '/uploads/' + req.file.filename;
            }

            // ✅ NOUVEAU: Ajouter l'adresse
            student.address = {
                street: req.body.street || '',
                city: req.body.city || '',
                postalCode: req.body.postalCode || '',
                country: req.body.country || ''
            };

            student.save().then(savedStudent => {
                let grades = [];
                try {
                    grades = typeof req.body.grades === 'string' 
                        ? JSON.parse(req.body.grades) 
                        : req.body.grades || [];
                } catch (e) {
                    grades = req.body.grades || [];
                }

                const gradePromises = grades.map(g => {
                    let grade = new Grade();
                    grade.student = savedStudent._id;
                    grade.course = g.courseId;
                    grade.grade = g.grade;
                    grade.date = new Date();
                    return grade.save();
                });

                Promise.all(gradePromises).then(() => {
                    res.json({
                        message: `student saved with id ${savedStudent.id}!`,
                        student: savedStudent
                    });
                }).catch(err => {
                    res.status(500).json({error: 'error saving grades', details: err.message});
                });
            }).catch(err => {
                if (req.file) {
                    fs.unlinkSync(req.file.path);
                }
                res.status(500).json({error: 'cant post student', details: err.message});
            });
        }).catch(err => {
            if (req.file) {
                fs.unlinkSync(req.file.path);
            }
            res.status(500).json({error: 'error checking id', details: err.message});
        });
=======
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
>>>>>>> origin/master
    });
}

function update(req, res) {
<<<<<<< HEAD
    upload.single('photo')(req, res, function(err) {
        if (err) {
            return res.status(400).json({error: err.message});
        }

        Student.findById(req.params.id).then(existingStudent => {
            if (!existingStudent) {
                if (req.file) {
                    fs.unlinkSync(req.file.path);
                }
                return res.status(404).json({error: 'Student not found'});
            }

            const updateData = {
                id: req.body.id,
                firstname: req.body.firstname,
                lastname: req.body.lastname,
                // ✅ NOUVEAU: Mettre à jour l'adresse
                address: {
                    street: req.body.street || '',
                    city: req.body.city || '',
                    postalCode: req.body.postalCode || '',
                    country: req.body.country || ''
                }
            };

            if (req.file) {
                if (existingStudent.photo) {
                    const oldPhotoPath = '.' + existingStudent.photo;
                    if (fs.existsSync(oldPhotoPath)) {
                        fs.unlinkSync(oldPhotoPath);
                    }
                }
                updateData.photo = '/uploads/' + req.file.filename;
            }

            Student.findByIdAndUpdate(req.params.id, updateData, { new: true })
                .then(updatedStudent => {
                    let grades = [];
                    try {
                        grades = typeof req.body.grades === 'string' 
                            ? JSON.parse(req.body.grades) 
                            : req.body.grades || [];
                    } catch (e) {
                        grades = req.body.grades || [];
                    }

                    Grade.deleteMany({student: req.params.id}).then(() => {
                        const gradePromises = grades.map(g => {
                            let grade = new Grade();
                            grade.student = req.params.id;
                            grade.course = g.courseId;
                            grade.grade = g.grade;
                            grade.date = new Date();
                            return grade.save();
                        });

                        Promise.all(gradePromises).then(() => {
                            res.json({
                                message: `student updated with id ${updatedStudent.id}!`,
                                student: updatedStudent
                            });
                        }).catch(err => {
                            res.status(500).json({error: 'error updating grades', details: err.message});
                        });
                    }).catch(err => {
                        res.status(500).json({error: 'error deleting old grades', details: err.message});
                    });
                }).catch(err => {
                    if (req.file) {
                        fs.unlinkSync(req.file.path);
                    }
                    res.status(500).json({error: 'cant update student', details: err.message});
                });
        }).catch(err => {
            if (req.file) {
                fs.unlinkSync(req.file.path);
            }
            res.status(500).json({error: 'error finding student', details: err.message});
        });
=======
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
>>>>>>> origin/master
    });
}

function remove(req, res) {
<<<<<<< HEAD
    Student.findById(req.params.id).then(student => {
        if (!student) {
            return res.status(404).json({error: 'Student not found'});
        }

        if (student.photo) {
            const photoPath = '.' + student.photo;
            if (fs.existsSync(photoPath)) {
                fs.unlinkSync(photoPath);
            }
        }

        Student.findByIdAndDelete(req.params.id).then(deletedStudent => {
            Grade.deleteMany({student: req.params.id}).then(() => {
                res.json({message: `student deleted with id ${deletedStudent.id}!`});
            }).catch(err => {
                res.status(500).json({error: 'error deleting grades', details: err.message});
            });
        }).catch(err => {
            res.status(500).json({error: 'cant delete student', details: err.message});
        });
    }).catch(err => {
        res.status(500).json({error: 'error finding student', details: err.message});
    });
}

module.exports = {getAll, create, update, remove};
=======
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
>>>>>>> origin/master
