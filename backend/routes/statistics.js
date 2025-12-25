let express = require('express');
let router = express.Router();
let { Student, Course, Grade } = require('../model/schemas');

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

module.exports = router;