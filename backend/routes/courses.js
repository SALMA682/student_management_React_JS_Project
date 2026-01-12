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