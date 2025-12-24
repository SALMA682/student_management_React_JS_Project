// Supprime une matière
function remove(req, res) {
  const id = req.params.id;
  Course.findByIdAndDelete(id)
    .then((course) => {
      if (!course)
        return res.status(404).json({ message: "Matière non trouvée" });
      res.json({ message: "Matière supprimée", id });
    })
    .catch((err) => {
      res
        .status(400)
        .json({ message: "Erreur lors de la suppression", error: err });
    });
}
let { Course, Student, Grade } = require("../model/schemas");

function getAll(req, res) {
  Course.find()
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
    const savedCourse = await course.save();

    // Générer des notes aléatoires pour chaque étudiant
    const students = await Student.find();
    const notes = [];
    students.forEach((student) => {
      // 70% de chances d'avoir une note
      if (Math.random() > 0.3) {
        notes.push({
          student: student._id,
          course: savedCourse._id,
          grade: Math.round((8 + Math.random() * 9) * 4) / 4, // Note réaliste sur 20, arrondie à 0.25
          date: new Date(),
        });
      }
    });
    if (notes.length > 0) {
      await Grade.insertMany(notes);
      console.log(
        `Généré ${notes.length} notes pour la matière ${savedCourse.name} (${savedCourse._id})`
      );
    } else {
      console.log(
        `Aucune note générée pour la matière ${savedCourse.name} (${savedCourse._id})`
      );
    }

    res.json(savedCourse);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur lors de l'ajout de la matière", error: err });
  }
}

// Met à jour une matière
function update(req, res) {
  const id = req.params.id;
  const { name, code } = req.body;
  Course.findByIdAndUpdate(id, { name, code }, { new: true })
    .then((course) => {
      if (!course)
        return res.status(404).json({ message: "Matière non trouvée" });
      res.json(course);
    })
    .catch((err) => {
      res
        .status(400)
        .json({ message: "Erreur lors de la modification", error: err });
    });
}

module.exports = { getAll, create, update, remove };
