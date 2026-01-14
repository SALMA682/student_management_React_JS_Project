let { UE, Course, Grade, Student, UEValidation } = require("../model/schemas");

// Récupérer toutes les UEs
function getAll(req, res) {
  UE.find()
    .populate('courses')
    .then((ues) => {
      res.json(ues);
    })
    .catch((err) => {
      res.status(400).json({ message: "Erreur lors de la récupération des UEs", error: err });
    });
}

// Récupérer une UE par ID
function getById(req, res) {
  const id = req.params.id;
  UE.findById(id)
    .populate('courses')
    .then((ue) => {
      if (!ue)
        return res.status(404).json({ message: "UE non trouvée" });
      res.json(ue);
    })
    .catch((err) => {
      res.status(400).json({ message: "Erreur lors de la récupération de l'UE", error: err });
    });
}

// Créer une nouvelle UE
async function create(req, res) {
  try {
    const { name, code, promotion, courseIds, creditPoints, minAverageForValidation, description } = req.body;

    if (!name || !code || !promotion) {
      return res.status(400).json({ message: "Les champs name, code et promotion sont obligatoires" });
    }

    let ue = new UE({
      name,
      code,
      promotion,
      courses: courseIds || [],
      creditPoints: creditPoints || 3,
      minAverageForValidation: minAverageForValidation || 10,
      description,
      compensationEnabled: true,
    });

    const savedUE = await ue.save();
    
    // Ajouter l'UE aux matières
    if (courseIds && courseIds.length > 0) {
      await Course.updateMany(
        { _id: { $in: courseIds } },
        { $push: { ues: savedUE._id } }
      );
    }

    const populatedUE = await savedUE.populate('courses');
    res.json({ message: "UE créée avec succès", ue: populatedUE });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la création de l'UE", error: err });
  }
}

// Modifier une UE
async function update(req, res) {
  try {
    const id = req.params.id;
    const { name, code, promotion, courseIds, creditPoints, minAverageForValidation, description, compensationEnabled } = req.body;

    const ue = await UE.findById(id);
    if (!ue) {
      return res.status(404).json({ message: "UE non trouvée" });
    }

    // Gérer les modifications des matières
    const oldCourseIds = ue.courses.map(c => c.toString());
    const newCourseIds = courseIds || [];
    
    // Supprimer l'UE des matières anciennes
    const toRemove = oldCourseIds.filter(id => !newCourseIds.includes(id));
    if (toRemove.length > 0) {
      await Course.updateMany(
        { _id: { $in: toRemove } },
        { $pull: { ues: id } }
      );
    }

    // Ajouter l'UE aux nouvelles matières
    const toAdd = newCourseIds.filter(id => !oldCourseIds.includes(id));
    if (toAdd.length > 0) {
      await Course.updateMany(
        { _id: { $in: toAdd } },
        { $push: { ues: id } }
      );
    }

    // Mettre à jour l'UE
    if (name) ue.name = name;
    if (code) ue.code = code;
    if (promotion) ue.promotion = promotion;
    if (courseIds) ue.courses = courseIds;
    if (creditPoints !== undefined) ue.creditPoints = creditPoints;
    if (minAverageForValidation !== undefined) ue.minAverageForValidation = minAverageForValidation;
    if (description) ue.description = description;
    if (compensationEnabled !== undefined) ue.compensationEnabled = compensationEnabled;

    const updatedUE = await ue.save();
    const populatedUE = await updatedUE.populate('courses');
    res.json({ message: "UE mise à jour avec succès", ue: populatedUE });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la mise à jour de l'UE", error: err });
  }
}

// Supprimer une UE
async function remove(req, res) {
  try {
    const id = req.params.id;
    const ue = await UE.findByIdAndDelete(id);
    
    if (!ue) {
      return res.status(404).json({ message: "UE non trouvée" });
    }

    // Supprimer l'UE des matières
    await Course.updateMany(
      { ues: id },
      { $pull: { ues: id } }
    );

    // Supprimer les validations associées
    await UEValidation.deleteMany({ ue: id });

    res.json({ message: "UE supprimée avec succès", id });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la suppression de l'UE", error: err });
  }
}

// Fonction utilitaire pour calculer la validation d'une UE
async function validateUEForStudent(studentId, ueId) {
  try {
    const student = await Student.findById(studentId);
    const ue = await UE.findById(ueId).populate('courses');
    
    if (!student || !ue) {
      console.error(`Validation error: Student=${!!student}, UE=${!!ue}`);
      return { error: "Étudiant ou UE non trouvé" };
    }

    console.log(`Validating UE ${ue.name} for student ${student.firstname} ${student.lastname}`);
    console.log(`UE has ${ue.courses.length} courses: ${ue.courses.map(c => c._id).join(', ')}`);

    // Récupérer les notes de l'étudiant pour chaque matière de l'UE
    const courseGrades = [];
    let totalGrade = 0;
    let hasEliminatoryGrade = false;
    let validCourseCount = 0;

    for (const course of ue.courses) {
      const grade = await Grade.findOne({ student: studentId, course: course._id });
      
      console.log(`Course ${course.name} (${course._id}): grade found = ${!!grade}, value = ${grade?.grade}`);
      
      if (grade) {
        const isEliminatory = grade.grade < (course.eliminatoryGrade || 30);
        
        courseGrades.push({
          course: {
            _id: course._id,
            name: course.name,
            code: course.code,
          },
          grade: grade.grade,
          isEliminatory,
        });

        if (isEliminatory) {
          hasEliminatoryGrade = true;
        } else {
          totalGrade += grade.grade;
          validCourseCount++;
        }
      }
    }

    console.log(`Found ${courseGrades.length} grades, ${validCourseCount} valid courses`);

    // Calculer la moyenne
    let averageGrade = 0;
    if (validCourseCount > 0) {
      averageGrade = totalGrade / validCourseCount;
    }

    // Déterminer si l'UE est validée
    // Règles: 
    // 1. Pas de note éliminatoire (sauf si compensation désactivée)
    // 2. Moyenne >= note minimale
    // 3. Si compensation activée, les matières se compensent
    let isValidated = false;
    
    if (!hasEliminatoryGrade && averageGrade >= ue.minAverageForValidation) {
      isValidated = true;
    }

    return {
      isValidated,
      averageGrade: Math.round(averageGrade * 100) / 100,
      hasEliminatoryGrade,
      courseGrades,
    };
  } catch (err) {
    console.error('Validation error:', err);
    return { error: err.message };
  }
}

// Valider une UE pour un étudiant
async function validateUEEndpoint(req, res) {
  try {
    const { studentId, ueId } = req.body;

    if (!studentId || !ueId) {
      return res.status(400).json({ message: "studentId et ueId sont obligatoires" });
    }

    const validation = await validateUEForStudent(studentId, ueId);

    if (validation.error) {
      return res.status(404).json({ message: validation.error });
    }

    // Sauvegarder la validation dans la base de données
    await UEValidation.findOneAndUpdate(
      { student: studentId, ue: ueId },
      {
        student: studentId,
        ue: ueId,
        averageGrade: validation.averageGrade,
        isValidated: validation.isValidated,
        hasEliminatoryGrade: validation.hasEliminatoryGrade,
        courseGrades: validation.courseGrades,
        validationDate: new Date(),
      },
      { upsert: true, new: true }
    );

    // Get the UE to add to the response
    const ue = await UE.findById(ueId);

    res.json({
      message: "Validation de l'UE effectuée",
      validation: {
        ...validation,
        ue: ue,
      },
    });
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la validation de l'UE", error: err });
  }
}

// Récupérer toutes les validations d'une UE
async function getValidations(req, res) {
  try {
    const ueId = req.params.id;
    
    const validations = await UEValidation.find({ ue: ueId })
      .populate('student')
      .populate('ue')
      .populate('courseGrades.course');

    res.json(validations);
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la récupération des validations", error: err });
  }
}

// Récupérer les UEs d'une promotion
async function getByPromotion(req, res) {
  try {
    const promotion = req.params.promotion;
    
    const ues = await UE.find({ promotion }).populate('courses');
    res.json(ues);
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la récupération des UEs", error: err });
  }
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
  validateUEEndpoint,
  getValidations,
  getByPromotion,
  validateUEForStudent,
};
