<<<<<<< HEAD
const { Course, Student, Grade, Professor } = require("../model/schemas");

// Get all courses with professors populated
function getAll(req, res) {
  Course.find()
    .populate('professor', 'firstname lastname email specialization')
    .populate('referentProfessor', 'firstname lastname email specialization')
    .then((courses) => {
      res.send(courses);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
}

// Create a new course
async function create(req, res) {
  try {
    const { name, code, professor, referentProfessor } = req.body;
    
    let course = new Course({
      name,
      code,
      professor, // ✅ Professeur qui enseigne
      referentProfessor // ✅ Professeur référent
    });

    const savedCourse = await course.save();
    const populatedCourse = await Course.findById(savedCourse._id)
      .populate('professor', 'firstname lastname email specialization')
      .populate('referentProfessor', 'firstname lastname email specialization');
=======
let { Course, Student, Grade } = require("../model/schemas");
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configuration du stockage multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = './uploads/syllabus/';
    // Créer le dossier s'il n'existe pas
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `syllabus_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Limite à 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Seuls les fichiers PDF sont acceptés'));
    }
  }
});

function getAll(req, res) {
  Course.find()
    .populate('prerequisites', 'name code')
    .then((classes) => {
      res.send(classes);
    })
    .catch((err) => {
      res.send(err);
    });
}

async function create(req, res) {
  try {
    let course = new Course();
    course.name = req.body.name;
    course.code = req.body.code;
    course.description = req.body.description;
    
    // Gestion du syllabus uploadé
    if (req.file) {
      course.syllabus = req.file.path;
    }
    
    // Gestion des pré-requis
    if (req.body.prerequisites) {
      try {
        course.prerequisites = JSON.parse(req.body.prerequisites);
      } catch (e) {
        course.prerequisites = req.body.prerequisites;
      }
    }
    
    const savedCourse = await course.save();
>>>>>>> origin/master

    // Générer des notes aléatoires pour chaque étudiant
    const students = await Student.find();
    const notes = [];
    students.forEach((student) => {
      // 70% de chances d'avoir une note
      if (Math.random() > 0.3) {
        notes.push({
          student: student._id,
          course: savedCourse._id,
          grade: Math.round((8 + Math.random() * 9) * 4) / 4,
          date: new Date(),
        });
      }
    });
<<<<<<< HEAD

    if (notes.length > 0) {
      await Grade.insertMany(notes);
      console.log(
        `✅ Généré ${notes.length} notes pour la matière ${savedCourse.name}`
      );
    }

    res.status(201).json(populatedCourse);
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de l'ajout de la matière", error: err });
  }
}

// Update a course
async function update(req, res) {
  try {
    const id = req.params.id;
    const { name, code, professor, referentProfessor } = req.body;

    const course = await Course.findByIdAndUpdate(
      id,
      { name, code, professor, referentProfessor },
      { new: true }
    )
      .populate('professor', 'firstname lastname email specialization')
      .populate('referentProfessor', 'firstname lastname email specialization');

    if (!course) {
      return res.status(404).json({ message: "Matière non trouvée" });
    }

    res.json(course);
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la modification", error: err });
  }
}

// Delete a course
async function remove(req, res) {
  try {
    const id = req.params.id;

    // Supprimer aussi les notes associées
    await Grade.deleteMany({ course: id });

    const course = await Course.findByIdAndDelete(id);

    if (!course) {
      return res.status(404).json({ message: "Matière non trouvée" });
    }

    res.json({ message: "Matière supprimée", id });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la suppression", error: err });
  }
}

// Get courses taught by a specific professor
async function getCoursesByProfessor(req, res) {
  try {
    const professorId = req.params.professorId;
    
    const courses = await Course.find({ professor: professorId })
      .populate('professor', 'firstname lastname email specialization')
      .populate('referentProfessor', 'firstname lastname email specialization');

    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la récupération des cours", error: err });
  }
}

module.exports = { getAll, create, update, remove, getCoursesByProfessor };
=======
    
    if (notes.length > 0) {
      await Grade.insertMany(notes);
      console.log(
        `Généré ${notes.length} notes pour la matière ${savedCourse.name} (${savedCourse._id})`
      );
    }

    res.json(savedCourse);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur lors de l'ajout de la matière", error: err.message });
  }
}

// Met à jour une matière
async function update(req, res) {
  try {
    const id = req.params.id;
    const updateData = {
      name: req.body.name,
      code: req.body.code,
      description: req.body.description
    };
    
    // Si un nouveau fichier est uploadé
    if (req.file) {
      // Supprimer l'ancien fichier si il existe
      const oldCourse = await Course.findById(id);
      if (oldCourse && oldCourse.syllabus && fs.existsSync(oldCourse.syllabus)) {
        fs.unlinkSync(oldCourse.syllabus);
      }
      updateData.syllabus = req.file.path;
    }
    
    // Gestion des pré-requis
    if (req.body.prerequisites) {
      try {
        updateData.prerequisites = JSON.parse(req.body.prerequisites);
      } catch (e) {
        updateData.prerequisites = req.body.prerequisites;
      }
    }
    
    const course = await Course.findByIdAndUpdate(id, updateData, { new: true })
      .populate('prerequisites', 'name code');
      
    if (!course) {
      return res.status(404).json({ message: "Matière non trouvée" });
    }
    
    res.json(course);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Erreur lors de la modification", error: err.message });
  }
}

// Supprime une matière
async function remove(req, res) {
  try {
    const id = req.params.id;
    const course = await Course.findById(id);
    
    if (!course) {
      return res.status(404).json({ message: "Matière non trouvée" });
    }
    
    // Supprimer le fichier syllabus si il existe
    if (course.syllabus && fs.existsSync(course.syllabus)) {
      fs.unlinkSync(course.syllabus);
    }
    
    await Course.findByIdAndDelete(id);
    res.json({ message: "Matière supprimée", id });
  } catch (err) {
    res
      .status(400)
      .json({ message: "Erreur lors de la suppression", error: err.message });
  }
}

// Télécharger le syllabus d'une matière
async function downloadSyllabus(req, res) {
  try {
    const id = req.params.id;
    const course = await Course.findById(id);
    
    if (!course || !course.syllabus) {
      return res.status(404).json({ message: "Syllabus non trouvé" });
    }
    
    if (!fs.existsSync(course.syllabus)) {
      return res.status(404).json({ message: "Fichier syllabus introuvable" });
    }
    
    res.download(course.syllabus, `syllabus_${course.code || course.name}.pdf`);
  } catch (err) {
    res.status(500).json({ message: "Erreur lors du téléchargement", error: err.message });
  }
}

module.exports = { getAll, create, update, remove, downloadSyllabus, upload };
>>>>>>> origin/master
