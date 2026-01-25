const { Professor, Course } = require("../model/schemas");
const User = require('../model/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
// const sendEmail = require('../utils/email'); // Removed
// const crypto = require('crypto'); // Removed

// Configuration Multer pour l'upload de photos (similaire à student)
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
    cb(null, 'prof-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }
});

// Get all professors
async function getAll(req, res) {
  try {
    const professors = await Professor.find().populate('user', 'email');
    res.json(professors);
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la récupération des professeurs", error: err });
  }
}

// Get a professor by ID
async function getById(req, res) {
  try {
    const professor = await Professor.findById(req.params.id).populate('user', 'email');
    if (!professor) {
      return res.status(404).json({ message: "Professeur non trouvé" });
    }
    res.json(professor);
  } catch (err) {
    res.status(500).json({ message: "Erreur", error: err });
  }
}

// Create a new professor
function create(req, res) {
  upload.single('photo')(req, res, async function (err) {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    try {
      const { firstname, lastname, email, password, phone, specialization } = req.body;

      // 1. Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ message: "Cet email est déjà utilisé par un autre utilisateur." });
      }

      // Check required password
      if (!password) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ message: "Mot de passe requis." });
      }

      // 2. Create User
      const newUser = new User({
        email,
        password: password, // Use provided password directly
        firstname,
        lastname,
        role: 'TEACHER'
        // mustChangePassword: true // Removed
      });
      await newUser.save();

      // 3. Create Professor linked to User
      const professor = new Professor({
        firstname,
        lastname,
        email,
        phone,
        specialization,
        user: newUser._id
      });

      if (req.file) {
        professor.photo = '/api/uploads/' + req.file.filename;
      }

      const savedProfessor = await professor.save();

      // No email sending

      res.status(201).json(savedProfessor);

    } catch (error) {
      if (req.file) fs.unlinkSync(req.file.path);
      res.status(500).json({ message: "Erreur lors de l'ajout du professeur", error: error.message });
    }
  });
}

// Update a professor
function update(req, res) {
  upload.single('photo')(req, res, async function (err) {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    try {
      const id = req.params.id;
      const { firstname, lastname, email, password, phone, specialization } = req.body;

      const professor = await Professor.findById(id);
      if (!professor) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(404).json({ message: "Professeur non trouvé" });
      }

      // 1. Update User info (email, password if provided)
      if (professor.user) {
        const user = await User.findById(professor.user);
        if (user) {
          user.email = email;
          user.firstname = firstname;
          user.lastname = lastname;
          if (password && password.trim() !== '') {
            user.password = password;
          }
          await user.save();
        }
      }

      // 2. Update Professor info
      professor.firstname = firstname;
      professor.lastname = lastname;
      professor.email = email;
      professor.phone = phone;
      professor.specialization = specialization;

      if (req.file) {
        // Delete old photo
        if (professor.photo) {
          const oldPath = '.' + professor.photo.replace('/api', '');
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        professor.photo = '/api/uploads/' + req.file.filename;
      }

      const updatedProfessor = await professor.save();
      res.json(updatedProfessor);

    } catch (error) {
      if (req.file) fs.unlinkSync(req.file.path);
      res.status(500).json({ message: "Erreur lors de la modification", error: error.message });
    }
  });
}

// Delete a professor
async function remove(req, res) {
  try {
    const id = req.params.id;
    const professor = await Professor.findById(id);

    if (!professor) {
      return res.status(404).json({ message: "Professeur non trouvé" });
    }

    // 1. Delete associated User
    if (professor.user) {
      await User.findByIdAndDelete(professor.user);
    }

    // 2. Delete photo
    if (professor.photo) {
      const photoPath = '.' + professor.photo.replace('/api', '');
      if (fs.existsSync(photoPath)) fs.unlinkSync(photoPath);
    }

    // 3. Delete Professor
    await Professor.findByIdAndDelete(id);

    res.json({ message: "Professeur et compte utilisateur supprimés", id });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la suppression", error: err.message });
  }
}

// Get courses taught by a professor
async function getCourses(req, res) {
  try {
    const professorId = req.params.id;

    const courses = await Course.find({ professor: professorId })
      .populate('professor', 'firstname lastname email specialization')
      .populate('referentProfessor', 'firstname lastname email specialization');

    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: "Erreur", error: err });
  }
}

module.exports = { getAll, getById, create, update, remove, getCourses };
