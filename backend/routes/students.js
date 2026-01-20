<<<<<<< HEAD
let { Student, Grade } = require('../model/schemas');
let User = require('../model/User');

function getAll(req, res) {
    Student.find()
        .populate('diploma')
        .populate('user', 'email role firstname lastname')
        .then((students) => {
            res.send(students);
        }).catch((err) => {
            res.send(err);
        });
}

function getById(req, res) {
    Student.findById(req.params.id)
        .populate('diploma')
        .populate('user', 'email role firstname lastname')
        .then((student) => {
            if (!student) {
                return res.status(404).json({ error: 'Student not found' });
            }
            res.send(student);
        }).catch((err) => {
            res.status(500).json({ error: 'Error fetching student', details: err.message });
        });
}


let { Student, Grade } = require("../model/schemas");
let multer = require("multer");
let path = require("path");
let fs = require("fs");

// ✅ CONFIGURATION MULTER POUR L'UPLOAD DE PHOTOS
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = "./uploads/";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "student-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

function getAll(req, res) {
  Student.find()
    .populate("diploma")
    .then((students) => {
      console.log(
        "📊 Étudiants retournés:",
        students.map((s) => ({
          id: s.id,
          nom: `${s.firstname} ${s.lastname}`,
          photo: s.photo,
          address: s.address,
        }))
      );
      res.send(students);
    })
    .catch((err) => {
      res.send(err);
    });
}

function create(req, res) {
  upload.single("photo")(req, res, function (err) {
    if (err) {
      console.error("❌ Erreur upload:", err.message);
      return res.status(400).json({ error: err.message });
    }

    console.log("📦 Données reçues:", {
      body: req.body,
      hasFile: !!req.file,
      fileName: req.file?.filename,
    });

    Student.findOne({ id: req.body.id })
      .then((existing) => {
        if (existing) {
          if (req.file) {
            fs.unlinkSync(req.file.path);
          }
          return res.status(400).json({ error: "ID already exists" });
        }

        let student = new Student();
        student.id = req.body.id;
        student.firstname = req.body.firstname;
        student.lastname = req.body.lastname;
        student.email = req.body.email || null;
        student.user = req.body.user || null;
        student.promotion = req.body.promotion;
        student.diploma = req.body.diploma || null;

        if (req.file) {
          student.photo = "/api/uploads/" + req.file.filename;
          console.log("📸 Photo sauvegardée:", student.photo);
        }

        // ✅ NOUVEAU: Ajouter l'adresse
        student.address = {
          street: req.body.street || "",
          city: req.body.city || "",
          zipCode: req.body.zipCode || "",
          country: req.body.country || "",
        };

        student
          .save()
          .then((savedStudent) => {
            let grades = [];
            try {
              grades =
                typeof req.body.grades === "string"
                  ? JSON.parse(req.body.grades)
                  : req.body.grades || [];
            } catch (e) {
              grades = req.body.grades || [];
            }

            const gradePromises = grades.map((g) => {
              let grade = new Grade();
              grade.student = savedStudent._id;
              grade.course = g.courseId;
              grade.grade = g.grade;
              grade.date = new Date();
              return grade.save();
            });

            Promise.all(gradePromises)
              .then(() => {
                res.json({
                  message: `student saved with id ${savedStudent.id}!`,
                  student: savedStudent,
                });
              })
              .catch((err) => {
                res
                  .status(500)
                  .json({ error: "error saving grades", details: err.message });
              });
          })
          .catch((err) => {
            if (req.file) {
              fs.unlinkSync(req.file.path);
            }
            res
              .status(500)
              .json({ error: "cant post student", details: err.message });
          });
      })
      .catch((err) => {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        res
          .status(500)
          .json({ error: "error checking id", details: err.message });
      });
  });
}

function update(req, res) {
    Student.findByIdAndUpdate(req.params.id, {
        id: req.body.id,
        firstname: req.body.firstname,
        lastname: req.body.lastname,
        email: req.body.email || null,
        user: req.body.user || null,
        diploma: req.body.diploma || null
    }, { new: true }).then(updatedStudent => {
        if (!updatedStudent) {
            return res.status(404).json({ error: 'Student not found' });
  upload.single("photo")(req, res, function (err) {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    Student.findById(req.params.id)
      .then((existingStudent) => {
        if (!existingStudent) {
          if (req.file) {
            fs.unlinkSync(req.file.path);
          }
          return res.status(404).json({ error: "Student not found" });
        }

        const updateData = {
          id: req.body.id,
          firstname: req.body.firstname,
          lastname: req.body.lastname,
          promotion: req.body.promotion,
          diploma: req.body.diploma || null,
          // ✅ NOUVEAU: Mettre à jour l'adresse
          address: {
            street: req.body.street || "",
            city: req.body.city || "",
            zipCode: req.body.zipCode || "",
            country: req.body.country || "",
          },
        };

        if (req.file) {
          if (existingStudent.photo) {
            const oldPhotoPath =
              "." + existingStudent.photo.replace("/api", "");
            if (fs.existsSync(oldPhotoPath)) {
              fs.unlinkSync(oldPhotoPath);
            }
          }
          updateData.photo = "/api/uploads/" + req.file.filename;
        }

        Student.findByIdAndUpdate(req.params.id, updateData, { new: true })
          .then((updatedStudent) => {
            let grades = [];
            try {
              grades =
                typeof req.body.grades === "string"
                  ? JSON.parse(req.body.grades)
                  : req.body.grades || [];
            } catch (e) {
              grades = req.body.grades || [];
            }

            Grade.deleteMany({ student: req.params.id })
              .then(() => {
                const gradePromises = grades.map((g) => {
                  let grade = new Grade();
                  grade.student = req.params.id;
                  grade.course = g.courseId;
                  grade.grade = g.grade;
                  grade.date = new Date();
                  return grade.save();
                });

                Promise.all(gradePromises)
                  .then(() => {
                    res.json({
                      message: `student updated with id ${updatedStudent.id}!`,
                      student: updatedStudent,
                    });
                  })
                  .catch((err) => {
                    res.status(500).json({
                      error: "error updating grades",
                      details: err.message,
                    });
                  });
              })
              .catch((err) => {
                res.status(500).json({
                  error: "error deleting old grades",
                  details: err.message,
                });
              });
          })
          .catch((err) => {
            if (req.file) {
              fs.unlinkSync(req.file.path);
            }
            res
              .status(500)
              .json({ error: "cant update student", details: err.message });
          });
      })
      .catch((err) => {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        res
          .status(500)
          .json({ error: "error finding student", details: err.message });
      });
  });
}

function remove(req, res) {
  Student.findById(req.params.id)
    .then((student) => {
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      if (student.photo) {
        const photoPath = "." + student.photo;
        if (fs.existsSync(photoPath)) {
          fs.unlinkSync(photoPath);
        }
      }

      Student.findByIdAndDelete(req.params.id)
        .then((deletedStudent) => {
          Grade.deleteMany({ student: req.params.id })
            .then(() => {
              res.json({
                message: `student deleted with id ${deletedStudent.id}!`,
              });
            })
            .catch((err) => {
              res
                .status(500)
                .json({ error: "error deleting grades", details: err.message });
            });
        })
        .catch((err) => {
          res
            .status(500)
            .json({ error: "cant delete student", details: err.message });
        });
    })
    .catch((err) => {
      res
        .status(500)
        .json({ error: "error finding student", details: err.message });
    });
=======
let { Student, Grade } = require("../model/schemas");
let User = require('../model/User');
let multer = require("multer");
let path = require("path");
let fs = require("fs");

// ✅ CONFIGURATION MULTER POUR L'UPLOAD DE PHOTOS
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = "./uploads/";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "student-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

function getAll(req, res) {
  Student.find()
    .populate("diploma")
    .populate("user", "email role firstname lastname")
    .then((students) => {
      console.log(
        "📊 Étudiants retournés:",
        students.map((s) => ({
          id: s.id,
          nom: `${s.firstname} ${s.lastname}`,
          photo: s.photo,
          address: s.address,
        }))
      );
      res.send(students);
    })
    .catch((err) => {
      res.send(err);
    });
}

function getById(req, res) {
  Student.findById(req.params.id)
    .populate("diploma")
    .populate("user", "email role firstname lastname")
    .then((student) => {
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }
      res.send(student);
    })
    .catch((err) => {
      res.status(500).json({ error: "Error fetching student", details: err.message });
    });
}

function create(req, res) {
  upload.single("photo")(req, res, async function (err) {
    if (err) {
      console.error("❌ Erreur upload:", err.message);
      return res.status(400).json({ error: err.message });
    }

    console.log("📦 Données reçues:", {
      body: req.body,
      hasFile: !!req.file,
      fileName: req.file?.filename,
    });

    const { id, firstname, lastname, email, password, role } = req.body;

    // Validation basique
    if (!email || !password) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: "Email et mot de passe requis pour créer un compte étudiant." });
    }

    try {
      // 1. Vérifier si l'étudiant (ID) existe déjà
      const existingStudent = await Student.findOne({ id: id });
      if (existingStudent) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: "ID étudiant déjà existant" });
      }

      // 2. Vérifier si l'utilisateur (Email) existe déjà
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: "Email déjà utilisé par un autre utilisateur" });
      }

      // 3. Créer l'utilisateur (User)
      // Note: le mot de passe sera hashé par le pre-save hook du User model
      const newUser = new User({
        email,
        password,
        firstname,
        lastname,
        role: 'STUDENT', // Force le rôle étudiant
        mustChangePassword: true // Flag pour demander le changement de mdp
      });

      const savedUser = await newUser.save();
      console.log(`✅ User créé pour l'étudiant: ${savedUser._id}`);

      // 4. Créer l'étudiant lié au User
      let student = new Student();
      student.id = id;
      student.firstname = firstname;
      student.lastname = lastname;
      student.email = email;
      student.user = savedUser._id; // Lien vers le compte User
      student.promotion = req.body.promotion;
      student.diploma = req.body.diploma || null;

      if (req.file) {
        student.photo = "/api/uploads/" + req.file.filename;
      }

      student.address = {
        street: req.body.street || "",
        city: req.body.city || "",
        zipCode: req.body.zipCode || "",
        country: req.body.country || "",
      };

      const savedStudent = await student.save();

      // 5. Gestion des notes (si fournies)
      let grades = [];
      try {
        grades = typeof req.body.grades === "string" ? JSON.parse(req.body.grades) : req.body.grades || [];
      } catch (e) {
        grades = req.body.grades || [];
      }

      const gradePromises = grades.map((g) => {
        let grade = new Grade();
        grade.student = savedStudent._id;
        grade.course = g.courseId;
        grade.grade = g.grade;
        grade.date = new Date();
        return grade.save();
      });

      await Promise.all(gradePromises);

      // 6. Simulation envoi email
      console.log("---------------------------------------------------------");
      console.log(`📧 [SIMULATION EMAIL] À: ${email}`);
      console.log(`Sujet: Bienvenue ! Votre compte étudiant a été créé.`);
      console.log(`Contenu: Voici vos accès. Login: ${email}, Mot de passe: ${password}`);
      console.log(`Veuillez changer votre mot de passe dès votre première connexion.`);
      console.log("---------------------------------------------------------");

      res.json({
        message: `Étudiant et compte utilisateur créés avec succès !`,
        student: savedStudent,
        user: { email: savedUser.email, id: savedUser._id }
      });

    } catch (err) {
      console.error("❌ Erreur création étudiant:", err);
      if (req.file) {
        try {
          if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
        } catch (unlinkErr) {
          console.error("⚠️ Impossible de supprimer le fichier temporaire:", unlinkErr);
        }
      }
      return res.status(500).json({ error: "Erreur serveur lors de la création: " + err.message });
    }


  });
}

function update(req, res) {
  upload.single("photo")(req, res, async function (err) {
    if (err) return res.status(400).json({ error: err.message });

    try {
      // Since we are using upload.single, req.body is now populated
      let student = await Student.findById(req.params.id);
      if (!student) {
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(404).json({ error: "Student not found" });
      }

      // Update fields
      student.firstname = req.body.firstname || student.firstname;
      student.lastname = req.body.lastname || student.lastname;
      student.email = req.body.email || student.email;
      student.promotion = req.body.promotion || student.promotion;

      if (req.body.diploma) student.diploma = req.body.diploma;
      if (req.body.user) student.user = req.body.user;

      // Address
      if (req.body.street || req.body.city || req.body.zipCode || req.body.country) {
        student.address = {
          street: req.body.street || (student.address && student.address.street) || "",
          city: req.body.city || (student.address && student.address.city) || "",
          zipCode: req.body.zipCode || (student.address && student.address.zipCode) || "",
          country: req.body.country || (student.address && student.address.country) || ""
        };
      }

      // Photo
      if (req.file) {
        // Delete old photo
        if (student.photo) {
          const oldPath = "." + student.photo.replace("/api", ""); // Remove /api prefix for fs
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        student.photo = "/api/uploads/" + req.file.filename;
      }

      const savedStudent = await student.save();

      // Grades
      if (req.body.grades) {
        let grades = [];
        try {
          grades = typeof req.body.grades === "string" ? JSON.parse(req.body.grades) : req.body.grades;
        } catch (e) { }

        // Delete old grades for this student
        await Grade.deleteMany({ student: savedStudent._id });

        const gradePromises = grades.map(g => {
          let grade = new Grade();
          grade.student = savedStudent._id;
          grade.course = g.courseId;
          grade.grade = g.grade;
          grade.date = new Date();
          return grade.save();
        });
        await Promise.all(gradePromises);
      }

      res.json({ message: "Student updated", student: savedStudent });

    } catch (err) {
      if (req.file) fs.unlinkSync(req.file.path);
      res.status(500).json({ error: "Error updating student", details: err.message });
    }
  });
}

function remove(req, res) {
  Student.findById(req.params.id)
    .then(student => {
      if (!student) return res.status(404).json({ error: "Student not found" });

      if (student.photo) {
        const photoPath = "." + student.photo.replace("/api", "");
        if (fs.existsSync(photoPath)) fs.unlinkSync(photoPath);
      }

      return Student.findByIdAndDelete(req.params.id);
    })
    .then(deleted => {
      return Grade.deleteMany({ student: req.params.id });
    })
    .then(() => res.json({ message: "Student and grades deleted" }))
    .catch(err => res.status(500).json({ error: "Error deleting", details: err.message }));
>>>>>>> e6437af (Redirecting each user to his personnal space and dashboards)
}

module.exports = { getAll, getById, create, update, remove };
