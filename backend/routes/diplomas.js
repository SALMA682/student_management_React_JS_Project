let { Diploma, Student, Grade } = require("../model/schemas");

function getAll(req, res) {
    Diploma.find()
        .populate({
            path: 'ues.courses',
            select: 'name code eliminatoryGrade'
        })
        .then((diplomas) => {
            res.send(diplomas);
        })
        .catch((err) => {
            res.status(500).send(err);
        });
}

async function create(req, res) {
    try {
        let diploma = new Diploma(req.body);
        const savedDiploma = await diploma.save();
        res.json(savedDiploma);
    } catch (err) {
        res.status(500).json({ message: "Erreur lors de la création du diplôme", error: err.message });
    }
}

async function update(req, res) {
    try {
        const id = req.params.id;
        const diploma = await Diploma.findByIdAndUpdate(id, req.body, { new: true })
            .populate({
                path: 'ues.courses',
                select: 'name code eliminatoryGrade'
            });

        if (!diploma) {
            return res.status(404).json({ message: "Diplôme non trouvé" });
        }

        res.json(diploma);
    } catch (err) {
        res.status(400).json({ message: "Erreur lors de la modification", error: err.message });
    }
}

async function remove(req, res) {
    try {
        const id = req.params.id;
        await Diploma.findByIdAndDelete(id);

        // Optional: Remove diploma reference from students
        await Student.updateMany({ diploma: id }, { $unset: { diploma: "" } });

        res.json({ message: "Diplôme supprimé", id });
    } catch (err) {
        res.status(400).json({ message: "Erreur lors de la suppression", error: err.message });
    }
}

// Check student validation for a diploma
async function getStudentValidation(req, res) {
    try {
        const studentId = req.params.studentId;
        const student = await Student.findById(studentId).populate({
            path: 'diploma',
            populate: {
                path: 'ues.courses'
            }
        });

        if (!student || !student.diploma) {
            return res.status(404).json({ message: "Étudiant sans diplôme" });
        }

        const diploma = student.diploma;
        const grades = await Grade.find({ student: studentId });

        let diplomaValidated = true;
        const uesStatus = diploma.ues.map(ue => {
            let ueSum = 0;
            let ueCount = 0;
            let eliminatoryHit = false;
            let courseDetails = [];

            ue.courses.forEach(course => {
                const studentGrades = grades.filter(g =>
                    g.course.toString() === course._id.toString()
                );

                // Calculate average for this course
                let courseAvg = 0;
                if (studentGrades.length > 0) {
                    const sum = studentGrades.reduce((acc, g) => acc + g.grade, 0);
                    courseAvg = sum / studentGrades.length;
                }

                // Check eliminatory grade
                // Assuming we check against individual grades, or the average?
                // Usually eliminatory applies to the course average or specific exam.
                // Let's assume it applies to the module average for simplicity here,
                // unless individual grades are strictly required. 
                // "Une UE ne peut pas être validée si l’étudiant obtient une note éliminatoire dans l’une des matières de l’UE"
                // This implies if ANY grade is below, OR if the course avg is below?
                // Usually "note éliminatoire dans une matière" means the final grade of the matter.
                // So we compare courseAvg < course.eliminatoryGrade.

                if (studentGrades.length > 0 && courseAvg < (course.eliminatoryGrade || 0)) {
                    eliminatoryHit = true;
                }

                ueSum += courseAvg;
                ueCount++;

                courseDetails.push({
                    course: course,
                    average: courseAvg,
                    isEliminated: studentGrades.length > 0 && courseAvg < (course.eliminatoryGrade || 0)
                });
            });

            const ueAverage = ueCount > 0 ? ueSum / ueCount : 0;
            const ueValidated = ueAverage >= 10 && !eliminatoryHit;

            if (!ueValidated) diplomaValidated = false;

            return {
                ueName: ue.name,
                average: ueAverage,
                validated: ueValidated,
                eliminatoryHit: eliminatoryHit,
                details: courseDetails
            };
        });

        res.json({
            student: { firstname: student.firstname, lastname: student.lastname },
            diplomaName: diploma.name,
            validated: diplomaValidated,
            ues: uesStatus
        });

    } catch (err) {
        res.status(500).json({ message: "Erreur lors du calcul", error: err.message });
    }
}

module.exports = { getAll, create, update, remove, getStudentValidation };
