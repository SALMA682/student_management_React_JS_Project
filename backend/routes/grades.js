<<<<<<< HEAD
const { Grade, Student, Course } = require("../model/schemas");

// Get all grades avec cours et professeurs populés
function getAll(req, res) {
  Grade.find()
    .populate({
      path: 'student',
      select: 'id firstname lastname photo address'
    })
    .populate({
      path: 'course',
      select: 'name code credits',
      populate: [
        { path: 'professor', select: 'firstname lastname email specialization' },
        { path: 'referentProfessor', select: 'firstname lastname email specialization' }
      ]
    })
    .then((grades) => {
      res.send(grades);
    })
    .catch((err) => {
      res.status(500).send(err);
    });
}

// Create a new grade
function create(req, res) {
  let grade = new Grade();

  grade.student = req.body.student;
  grade.course = req.body.course;
  grade.grade = req.body.grade;
  grade.date = req.body.date;

  grade
    .save()
    .then((savedGrade) => {
      // Repopuler pour retourner les données complètes
      return Grade.findById(savedGrade._id)
        .populate({
          path: 'student',
          select: 'id firstname lastname photo address'
        })
        .populate({
          path: 'course',
          select: 'name code credits',
          populate: [
            { path: 'professor', select: 'firstname lastname email specialization' },
            { path: 'referentProfessor', select: 'firstname lastname email specialization' }
          ]
        });
    })
    .then((populatedGrade) => {
      res.json({ message: `Note sauvegardée avec succès!`, grade: populatedGrade });
    })
    .catch((err) => {
      console.log(err);
      res.status(400).json({ message: "Impossible de créer la note", error: err.message });
    });
}

// Update a grade
function update(req, res) {
  const id = req.params.id;
  const { grade } = req.body;
  
  Grade.findByIdAndUpdate(id, { grade }, { new: true })
    .populate({
      path: 'student',
      select: 'id firstname lastname photo address'
    })
    .populate({
      path: 'course',
      select: 'name code credits',
      populate: [
        { path: 'professor', select: 'firstname lastname email specialization' },
        { path: 'referentProfessor', select: 'firstname lastname email specialization' }
      ]
    })
    .then((updated) => {
      if (!updated)
        return res.status(404).json({ message: "Note non trouvée" });
      res.json(updated);
    })
    .catch((err) => {
      res
        .status(400)
        .json({ message: "Erreur lors de la modification", error: err });
    });
}

// Delete a grade
function remove(req, res) {
  const id = req.params.id;
  
=======
// Supprimer une note
function remove(req, res) {
  const id = req.params.id;
>>>>>>> origin/master
  Grade.findByIdAndDelete(id)
    .then((deleted) => {
      if (!deleted)
        return res.status(404).json({ message: "Note non trouvée" });
      res.json({ message: "Note supprimée", id });
    })
    .catch((err) => {
      res
        .status(400)
        .json({ message: "Erreur lors de la suppression", error: err });
    });
}
<<<<<<< HEAD

module.exports = { getAll, create, update, remove };
=======
let { Grade, Student, Course } = require("../model/schemas");

function getAll(req, res) {
  let filter = {};
  if (req.query.student) filter.student = req.query.student;

  Grade.find(filter)
    .populate("student")
    .populate("course")
    .then((grades) => {
      res.send(grades);
    })
    .catch((err) => {
      res.send(err);
    });
}

function create(req, res) {
  let grade = new Grade();

  grade.student = req.body.student;
  grade.course = req.body.course;
  grade.grade = req.body.grade;
  grade.date = req.body.date;

  grade
    .save()
    .then((grade) => {
      res.json({ message: `grade saved with id ${grade.id}!` });
    })
    .catch((err) => {
      console.log(err);
      res.status(400).send("cant post grade ", err.message);
    });
}

// Mettre à jour une note
function update(req, res) {
  const id = req.params.id;
  const { grade } = req.body;
  Grade.findByIdAndUpdate(id, { grade }, { new: true })
    .then((updated) => {
      if (!updated)
        return res.status(404).json({ message: "Note non trouvée" });
      res.json(updated);
    })
    .catch((err) => {
      res
        .status(400)
        .json({ message: "Erreur lors de la modification", error: err });
    });
}

module.exports = { getAll, create, update, remove };
>>>>>>> origin/master
