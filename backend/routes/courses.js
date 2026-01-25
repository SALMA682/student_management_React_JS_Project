const { Course, Student, Grade, Professor } = require("../model/schemas");
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configuration du stockage multer pour les syllabus
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = './uploads/syllabus/';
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
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Seuls les fichiers PDF sont acceptés'));
    }
  }
});

// Get all courses with professors and prerequisites populated
function getAll(req, res) {
  Course.find()
    .populate('professor', 'firstname lastname email specialization')
    .populate('referentProfessor', 'firstname lastname email specialization')
    .populate('prerequisites', 'name code')
    .then((courses) => {
      res.send(courses);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
}

// ✅ AJOUT: Get a single course by ID
async function getById(req, res) {
  try {
    const course = await Course.findById(req.params.id)
      .populate('professor', 'firstname lastname email specialization')
      .populate('referentProfessor', 'firstname lastname email specialization')
      .populate('prerequisites', 'name code');

    if (!course) {
      return res.status(404).json({ message: "Matière non trouvée" });
    }

    res.json(course);
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la récupération de la matière", error: err.message });
  }
}

// Create a new course
async function create(req, res) {
  try {
    const { name, code, professor, referentProfessor, description } = req.body;

    let course = new Course({
      name,
      code,
      description,
      professor,
      referentProfessor
    });

    if (req.file) {
      course.syllabus = req.file.path;
    }

    if (req.body.prerequisites) {
      try {
        course.prerequisites = JSON.parse(req.body.prerequisites);
      } catch (e) {
        course.prerequisites = req.body.prerequisites;
      }
    }

    const savedCourse = await course.save();
    const populatedCourse = await Course.findById(savedCourse._id)
      .populate('professor', 'firstname lastname email specialization')
      .populate('referentProfessor', 'firstname lastname email specialization')
      .populate('prerequisites', 'name code');

    const students = await Student.find();
    const notes = [];
    students.forEach((student) => {
      if (Math.random() > 0.3) {
        notes.push({
          student: student._id,
          course: savedCourse._id,
          grade: Math.round((8 + Math.random() * 9) * 4) / 4,
          date: new Date(),
        });
      }
    });

    if (notes.length > 0) {
      await Grade.insertMany(notes);
      console.log(`✅ Généré ${notes.length} notes pour la matière ${savedCourse.name}`);
    }

    res.status(201).json(populatedCourse);
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de l'ajout de la matière", error: err.message });
  }
}

// Update a course
async function update(req, res) {
  try {
    const id = req.params.id;
    const { name, code, professor, referentProfessor, description } = req.body;

    const updateData = {
      name,
      code,
      description,
      professor,
      referentProfessor
    };

    if (req.file) {
      const oldCourse = await Course.findById(id);
      if (oldCourse && oldCourse.syllabus && fs.existsSync(oldCourse.syllabus)) {
        fs.unlinkSync(oldCourse.syllabus);
      }
      updateData.syllabus = req.file.path;
    }

    if (req.body.prerequisites) {
      try {
        updateData.prerequisites = JSON.parse(req.body.prerequisites);
      } catch (e) {
        updateData.prerequisites = req.body.prerequisites;
      }
    }

    const course = await Course.findByIdAndUpdate(id, updateData, { new: true })
      .populate('professor', 'firstname lastname email specialization')
      .populate('referentProfessor', 'firstname lastname email specialization')
      .populate('prerequisites', 'name code');

    if (!course) {
      return res.status(404).json({ message: "Matière non trouvée" });
    }

    res.json(course);
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la modification", error: err.message });
  }
}

// Delete a course
async function remove(req, res) {
  try {
    const id = req.params.id;
    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).json({ message: "Matière non trouvée" });
    }

    if (course.syllabus && fs.existsSync(course.syllabus)) {
      fs.unlinkSync(course.syllabus);
    }

    await Grade.deleteMany({ course: id });
    await Course.findByIdAndDelete(id);

    res.json({ message: "Matière supprimée", id });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la suppression", error: err.message });
  }
}

// Get courses taught by a specific professor
async function getCoursesByProfessor(req, res) {
  try {
    const professorId = req.params.professorId;

    const courses = await Course.find({ professor: professorId })
      .populate('professor', 'firstname lastname email specialization')
      .populate('referentProfessor', 'firstname lastname email specialization')
      .populate('prerequisites', 'name code');

    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la récupération des cours", error: err });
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

    // Convertir l'URL stockée (/api/uploads/...) en chemin système
    let filePath;
    const filename = path.basename(course.syllabus);

    // Essayer le chemin racine uploads (utilisé par le script populate)
    const rootUploadPath = path.join(__dirname, '..', 'uploads', filename);

    // Essayer le chemin uploads/syllabus (utilisé par l'upload manuel)
    const syllabusUploadPath = path.join(__dirname, '..', 'uploads', 'syllabus', filename);

    if (fs.existsSync(rootUploadPath)) {
      filePath = rootUploadPath;
    } else if (fs.existsSync(syllabusUploadPath)) {
      filePath = syllabusUploadPath;
    } else {
      // Fallback: essayer de l'utiliser tel quel si c'est un chemin absolu (héritage)
      if (fs.existsSync(course.syllabus)) {
        filePath = course.syllabus;
      } else {
        return res.status(404).json({ message: "Fichier syllabus introuvable sur le serveur" });
      }
    }

    // Déterminer le nom de téléchargement (ajouter .txt si c'est le cas)
    const ext = path.extname(filePath);
    res.download(filePath, `syllabus_${course.code || course.name.replace(/[^a-z0-9]/gi, '_')}${ext}`);
  } catch (err) {
    console.error('Download error:', err);
    res.status(500).json({ message: "Erreur lors du téléchargement", error: err.message });
  }
}

// ✅ MODIFIÉ: Ajout de getById dans l'export
module.exports = {
  getAll,
  getById,  // ✅ AJOUTÉ
  create,
  update,
  remove,
  getCoursesByProfessor,
  downloadSyllabus,
  upload
};