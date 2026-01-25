const { Student, Grade } = require('../model/schemas');
const User = require('../model/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
// const sendEmail = require('../utils/email');
// const crypto = require('crypto');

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
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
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
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// ✅ GET ALL STUDENTS
function getAll(req, res) {
  Student.find()
    .populate('diploma')
    .populate('user', 'email role firstname lastname')
    .then((students) => {
      res.send(students);
    })
    .catch((err) => {
      res.status(500).json({ error: 'Error fetching students', details: err.message });
    });
}

// ✅ GET STUDENT BY ID
function getById(req, res) {
  Student.findById(req.params.id)
    .populate('diploma')
    .populate('user', 'email role firstname lastname')
    .then((student) => {
      if (!student) {
        return res.status(404).json({ error: 'Student not found' });
      }
      res.send(student);
    })
    .catch((err) => {
      res.status(500).json({ error: 'Error fetching student', details: err.message });
    });
}

// ✅ CREATE STUDENT
function create(req, res) {
  upload.single('photo')(req, res, async function (err) {
    if (err) {
      console.error('❌ Erreur upload:', err.message);
      return res.status(400).json({ error: err.message });
    }

    try {
      const { firstname, lastname, email, password, promotion, diploma, id, street, city, zipCode, country, grades: gradesJson } = req.body;

      // 1. Check if ID already exists
      const existingStudent = await Student.findOne({ id: id });
      if (existingStudent) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: 'ID already exists' });
      }

      // 2. Check if Email already exists (if provided)
      if (email) {
        const existingUser = await User.findOne({ email: email });
        if (existingUser) {
          if (req.file) fs.unlinkSync(req.file.path);
          return res.status(400).json({ error: 'Email already exists' });
        }
      }

      // 3. Create User (if email provided)
      let userId = null;

      if (email) {
        if (!password) {
          if (req.file) fs.unlinkSync(req.file.path);
          return res.status(400).json({ error: 'Mot de passe requis pour créer un compte utilisateur.' });
        }

        const newUser = new User({
          email,
          password: password, // Use provided password
          firstname,
          lastname,
          role: 'STUDENT'
          // mustChangePassword: true // Removed
        });
        const savedUser = await newUser.save();
        userId = savedUser._id;
      }

      // 4. Create Student
      let student = new Student();
      student.id = id;
      student.firstname = firstname;
      student.lastname = lastname;
      student.email = email || null;
      student.user = userId;
      student.promotion = promotion;
      student.diploma = diploma || null;

      if (req.file) {
        student.photo = '/api/uploads/' + req.file.filename;
      }

      student.address = {
        street: street || '',
        city: city || '',
        zipCode: zipCode || '',
        country: country || ''
      };

      const savedStudent = await student.save();

      // No email sending

      // 6. Handle Grades
      let grades = [];
      try {
        grades = typeof gradesJson === 'string'
          ? JSON.parse(gradesJson)
          : gradesJson || [];
      } catch (e) {
        grades = gradesJson || [];
      }

      if (grades.length > 0) {
        const gradePromises = grades.map((g) => {
          let grade = new Grade();
          grade.student = savedStudent._id;
          grade.course = g.courseId;
          grade.grade = g.grade;
          grade.date = new Date();
          return grade.save();
        });
        await Promise.all(gradePromises);
      }

      res.json({
        message: `student saved with id ${savedStudent.id}!`,
        student: savedStudent
      });

    } catch (err) {
      if (req.file) fs.unlinkSync(req.file.path);
      res.status(500).json({ error: 'cant post student', details: err.message });
    }
  });
}

// ✅ UPDATE STUDENT
function update(req, res) {
  upload.single('photo')(req, res, async function (err) {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    try {
      const studentId = req.params.id;
      const { firstname, lastname, email, password, promotion, diploma, id, street, city, zipCode, country, grades: gradesJson } = req.body;

      const existingStudent = await Student.findById(studentId);
      if (!existingStudent) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(404).json({ error: 'Student not found' });
      }

      // Update User info if User exists or create one if email is added
      if (existingStudent.user) {
        const user = await User.findById(existingStudent.user);
        if (user && email) {
          user.email = email;
          user.firstname = firstname;
          user.lastname = lastname;
          if (password && password.trim() !== '') {
            user.password = password;
          }
          await user.save();
        }
      } else if (email) {
        // Logic could check if an existing user with this email exists and link it, or error
        // For now, we assume user management happens via Student primarily
      }

      // Update Student
      const updateData = {
        id: id,
        firstname: firstname,
        lastname: lastname,
        email: email || null,
        promotion: promotion,
        diploma: diploma || null,
        address: {
          street: street || '',
          city: city || '',
          zipCode: zipCode || '',
          country: country || ''
        }
      };

      if (req.file) {
        if (existingStudent.photo) {
          const oldPhotoPath = '.' + existingStudent.photo.replace('/api', '');
          if (fs.existsSync(oldPhotoPath)) {
            fs.unlinkSync(oldPhotoPath);
          }
        }
        updateData.photo = '/api/uploads/' + req.file.filename;
      }

      const updatedStudent = await Student.findByIdAndUpdate(studentId, updateData, { new: true });

      // Update Grades
      let grades = [];
      try {
        grades = typeof gradesJson === 'string' ? JSON.parse(gradesJson) : gradesJson || [];
      } catch (e) {
        grades = [];
      }

      await Grade.deleteMany({ student: studentId });
      const gradePromises = grades.map((g) => {
        let grade = new Grade();
        grade.student = studentId;
        grade.course = g.courseId;
        grade.grade = g.grade;
        grade.date = new Date();
        return grade.save();
      });
      await Promise.all(gradePromises);

      res.json({
        message: `student updated with id ${updatedStudent.id}!`,
        student: updatedStudent
      });

    } catch (err) {
      if (req.file) fs.unlinkSync(req.file.path);
      res.status(500).json({ error: 'cant update student', details: err.message });
    }
  });
}

// ✅ DELETE STUDENT
function remove(req, res) {
  Student.findById(req.params.id)
    .then((student) => {
      if (!student) {
        return res.status(404).json({ error: 'Student not found' });
      }

      if (student.photo) {
        const photoPath = '.' + student.photo.replace('/api', '');
        if (fs.existsSync(photoPath)) {
          fs.unlinkSync(photoPath);
        }
      }

      // Delete User if exists
      if (student.user) {
        User.findByIdAndDelete(student.user).catch(err => console.error("Error deleting user linked to student", err));
      }

      Student.findByIdAndDelete(req.params.id)
        .then((deletedStudent) => {
          Grade.deleteMany({ student: req.params.id })
            .then(() => {
              res.json({
                message: `student deleted with id ${deletedStudent.id}!`
              });
            })
            .catch((err) => {
              res.status(500).json({ error: 'error deleting grades', details: err.message });
            });
        })
        .catch((err) => {
          res.status(500).json({ error: 'cant delete student', details: err.message });
        });
    })
    .catch((err) => {
      res.status(500).json({ error: 'error finding student', details: err.message });
    });
}

module.exports = { getAll, getById, create, update, remove };
