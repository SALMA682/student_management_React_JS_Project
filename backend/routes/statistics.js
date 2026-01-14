let express = require('express');
let router = express.Router();
let { Student, Course, Grade } = require('../model/schemas');
const { Parser } = require('json2csv');
const PDFDocument = require('pdfkit');

// Moyenne des notes
router.get('/average-grades', async (req, res) => {
  try {
    const result = await Grade.aggregate([
      {
        $group: {
          _id: null,
          average: { $avg: '$grade' }
        }
      }
    ]);
    res.json({ average: result[0]?.average || 0 });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Nombre d'étudiants
router.get('/student-count', async (req, res) => {
  try {
    const count = await Student.countDocuments();
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Moyennes par cours
router.get('/averages-per-course', async (req, res) => {
  try {
    const result = await Grade.aggregate([
      {
        $lookup: {
          from: 'courses',
          localField: 'course',
          foreignField: '_id',
          as: 'courseInfo'
        }
      },
      {
        $unwind: '$courseInfo'
      },
      {
        $group: {
          _id: '$course',
          courseName: { $first: '$courseInfo.name' },
          average: { $avg: '$grade' }
        }
      }
    ]);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Classement des étudiants
router.get('/student-rankings', async (req, res) => {
  try {
    const result = await Grade.aggregate([
      {
        $lookup: {
          from: 'students',
          localField: 'student',
          foreignField: '_id',
          as: 'studentInfo'
        }
      },
      {
        $unwind: '$studentInfo'
      },
      {
        $group: {
          _id: '$student',
          studentName: { $first: { $concat: ['$studentInfo.firstname', ' ', '$studentInfo.lastname'] } },
          average: { $avg: '$grade' }
        }
      },
      {
        $sort: { average: -1 }
      }
    ]);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Export CSV
router.get('/export-csv', async (req, res) => {
  try {
    const grades = await Grade.find()
      .populate('student', 'id firstname lastname')
      .populate('course', 'name code');

    const data = grades.map(grade => ({
      student_id: grade.student.id,
      student_firstname: grade.student.firstname,
      student_lastname: grade.student.lastname,
      course_name: grade.course.name,
      course_code: grade.course.code,
      grade: grade.grade,
      date: grade.date
    }));

    const fields = ['student_id', 'student_firstname', 'student_lastname', 'course_name', 'course_code', 'grade', 'date'];
    const opts = { fields };
    const parser = new Parser(opts);
    const csv = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment('grades_export.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Générer bulletin PDF pour un étudiant
router.get('/student-report/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const grades = await Grade.find({ student: studentId })
      .populate('course', 'name code')
      .sort({ course: 1 });

    // Calculer la moyenne
    const totalGrades = grades.reduce((sum, g) => sum + g.grade, 0);
    const average = grades.length > 0 ? totalGrades / grades.length : 0;

    // Créer le PDF
    const doc = new PDFDocument({ 
      size: 'A4',
      margins: { top: 50, bottom: 50, left: 50, right: 50 }
    });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=bulletin_${student.firstname}_${student.lastname}.pdf`);
    doc.pipe(res);

    // En-tête avec bordure
    doc.rect(50, 50, 495, 740).stroke();
    
    // Titre principal
    doc.fontSize(24)
       .fillColor('#2c3e50')
       .text('BULLETIN DE NOTES', 50, 70, { align: 'center', width: 495 });
    
    doc.moveTo(70, 105).lineTo(525, 105).stroke();

    // Section Étudiant
    doc.fontSize(16)
       .fillColor('#34495e')
       .text('INFORMATIONS ÉTUDIANT', 70, 130);
    
    doc.fontSize(12)
       .fillColor('#2c3e50')
       .text(`Nom complet: ${student.firstname} ${student.lastname}`, 70, 160)
       .text(`Numéro d'étudiant: ${student.id}`, 70, 180)
       .text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 70, 200);

    // Ligne de séparation
    doc.moveTo(70, 230).lineTo(525, 230).stroke();

    // Moyenne générale - Boîte mise en évidence
    doc.roundedRect(70, 250, 455, 60, 5)
       .fillAndStroke('#e8f5e9', '#4caf50');
    
    doc.fontSize(14)
       .fillColor('#2e7d32')
       .text('MOYENNE GÉNÉRALE', 80, 265);
    
    doc.fontSize(28)
       .fillColor('#1b5e20')
       .text(`${average.toFixed(2)} / 100`, 80, 285);

    // Tableau des notes
    doc.fontSize(16)
       .fillColor('#34495e')
       .text('DÉTAIL DES NOTES', 70, 340);

    // En-têtes du tableau
    let yPosition = 370;
    doc.fontSize(11)
       .fillColor('#ffffff');
    
    // Fond bleu pour l'en-tête
    doc.rect(70, yPosition, 455, 25).fill('#3498db');
    
    doc.text('Matière', 80, yPosition + 7, { width: 200, continued: false })
       .text('Code', 290, yPosition + 7, { width: 80, continued: false })
       .text('Note', 380, yPosition + 7, { width: 60, continued: false })
       .text('Date', 450, yPosition + 7, { width: 70, continued: false });

    yPosition += 25;

    // Lignes du tableau
    grades.forEach((grade, index) => {
      // Alternance de couleurs
      if (index % 2 === 0) {
        doc.rect(70, yPosition, 455, 25).fill('#ecf0f1');
      } else {
        doc.rect(70, yPosition, 455, 25).fill('#ffffff');
      }

      // Couleur de la note selon le résultat
      let noteColor = '#2c3e50';
      if (grade.grade >= 75) noteColor = '#27ae60'; // Vert pour excellentes notes
      else if (grade.grade >= 60) noteColor = '#f39c12'; // Orange pour notes moyennes
      else noteColor = '#e74c3c'; // Rouge pour notes faibles

      doc.fontSize(10)
         .fillColor('#2c3e50')
         .text(grade.course.name, 80, yPosition + 7, { width: 200, continued: false })
         .text(grade.course.code || '-', 290, yPosition + 7, { width: 80, continued: false });
      
      doc.fillColor(noteColor)
         .text(`${grade.grade}`, 380, yPosition + 7, { width: 60, continued: false });
      
      doc.fillColor('#7f8c8d')
         .text(new Date(grade.date).toLocaleDateString('fr-FR'), 450, yPosition + 7, { width: 70, continued: false });

      yPosition += 25;

      // Nouvelle page si nécessaire
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 70;
      }
    });

    // Bordure du tableau
    doc.rect(70, 370, 455, yPosition - 370).stroke();

    // Pied de page
<<<<<<< HEAD
    const totalPages = doc.bufferedPageRange().count;
    for (let i = 0; i < totalPages; i++) {
      doc.switchToPage(i);
      doc.fontSize(9)
         .fillColor('#95a5a6')
         .text(
           `Page ${i + 1} sur ${totalPages} - Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`,
=======
    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(range.start + i);
      doc.fontSize(9)
         .fillColor('#95a5a6')
         .text(
           `Page ${i + 1} sur ${range.count} - Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`,
>>>>>>> origin/master
           50,
           770,
           { align: 'center', width: 495 }
         );
    }

    doc.end();
  } catch (error) {
    console.error('Erreur génération PDF:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;