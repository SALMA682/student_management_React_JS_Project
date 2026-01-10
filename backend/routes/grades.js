// Supprimer une note
function remove(req, res) {
  const id = req.params.id;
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
