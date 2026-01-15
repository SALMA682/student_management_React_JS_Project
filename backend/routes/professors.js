const { Professor, Course } = require("../model/schemas");

// Get all professors
async function getAll(req, res) {
  try {
    const professors = await Professor.find();
    res.json(professors);
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la récupération des professeurs", error: err });
  }
}

// Get a professor by ID
async function getById(req, res) {
  try {
    const professor = await Professor.findById(req.params.id);
    if (!professor) {
      return res.status(404).json({ message: "Professeur non trouvé" });
    }
    res.json(professor);
  } catch (err) {
    res.status(500).json({ message: "Erreur", error: err });
  }
}

// Create a new professor
async function create(req, res) {
  try {
    const { firstname, lastname, email, phone, specialization, photo } = req.body;

    const professor = new Professor({
      firstname,
      lastname,
      email,
      phone,
      specialization,
      photo
    });

    const savedProfessor = await professor.save();
    res.status(201).json(savedProfessor);
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de l'ajout du professeur", error: err });
  }
}

// Update a professor
async function update(req, res) {
  try {
    const id = req.params.id;
    const { firstname, lastname, email, phone, specialization, photo } = req.body;

    const professor = await Professor.findByIdAndUpdate(
      id,
      { firstname, lastname, email, phone, specialization, photo },
      { new: true }
    );

    if (!professor) {
      return res.status(404).json({ message: "Professeur non trouvé" });
    }

    res.json(professor);
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la modification", error: err });
  }
}

// Delete a professor
async function remove(req, res) {
  try {
    const id = req.params.id;

    const professor = await Professor.findByIdAndDelete(id);

    if (!professor) {
      return res.status(404).json({ message: "Professeur non trouvé" });
    }

    res.json({ message: "Professeur supprimé", id });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la suppression", error: err });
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