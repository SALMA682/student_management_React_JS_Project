let { Course } = require("../model/schemas");

function getAll(req, res) {
  Course.find()
    .then((classes) => {
      res.send(classes);
    })
    .catch((err) => {
      res.send(err);
    });
}

function create(req, res) {
  let course = new Course();
  course.name = req.body.name;
  course.code = req.body.code;

  course
    .save()
    .then((course) => {
      res.json({ message: `course saved with id ${course.id}!` });
    })
    .catch((err) => {
      res.send("cant post course ", err);
    });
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

module.exports = { getAll, create, update };
