# Base de Données - Student Management System

Ce dossier contient tous les fichiers nécessaires pour initialiser et tester la base de données du système de gestion des étudiants.

## 📁 Contenu

### 1. `seedDatabase.js`

**Script d'initialisation de la base de données**

Ce script permet de peupler automatiquement la base de données MongoDB avec un jeu de données complet et cohérent.

#### Données créées :

- **15+ comptes utilisateurs** (admin, scolarité, professeurs, étudiants)
- **8 professeurs** avec spécialisations
- **10 étudiants** (4 M2, 4 M1, 2 L3)
- **12 cours** assignés à des professeurs
- **6 UEs** (Unités d'Enseignement) avec cours associés
- **3 diplômes** (Master MBDS, Master Info, Licence)
- **60+ notes** (entre 8 et 18/20)
- **Validations d'UE** calculées automatiquement

#### 🔑 Comptes de test créés :

| Rôle       | Username    | Password     |
| ---------- | ----------- | ------------ |
| Admin      | admin       | admin123     |
| Scolarité  | scolarite   | scolarite123 |
| Professeur | jean.dupont | prof123      |
| Étudiant   | hiba.hmadad | student123   |

#### 📝 Utilisation :

```bash
# Depuis le dossier backend
cd ../backend
node "../Base de données/seedDatabase.js"
```

**Prérequis :**

- MongoDB en cours d'exécution
- Variables d'environnement configurées (`.env`)
- Dépendances npm installées (`mongoose`, `bcryptjs`, `dotenv`)

**Résultat :**
Le script vide toutes les collections existantes et les repeuple avec les données de test. Parfait pour :

- Initialiser le projet
- Réinitialiser la base après des tests
- Créer un environnement de développement cohérent

---

### 2. `Student_Management_API.postman_collection.json`

**Collection Postman complète pour tester l'API**

Cette collection contient plus de 50 requêtes organisées pour tester tous les endpoints de l'API.

#### 📂 Structure de la collection :

**1. Authentication** (4 requêtes)

- Login Admin
- Login Scolarité
- Login Student
- Register New User

**2. Students** (7 requêtes)

- Get All Students
- Get Student by ID
- Create Student
- Update Student
- Delete Student
- Get Students by Promotion
- Get Student Grades

**3. Courses** (5 requêtes)

- Get All Courses
- Get Course by ID
- Create Course
- Update Course
- Delete Course

**4. Grades** (7 requêtes)

- Get All Grades
- Get Grade by ID
- Create Grade
- Update Grade
- Delete Grade
- Get Grades by Student
- Get Grades by Course

**5. Professors** (6 requêtes)

- Get All Professors
- Get Professor by ID
- Create Professor
- Update Professor
- Delete Professor
- Get Professor Courses

**6. UEs** (7 requêtes)

- Get All UEs
- Get UE by ID
- Create UE
- Update UE
- Delete UE
- Get UEs by Promotion
- Validate UE for Student

**7. Diplomas** (5 requêtes)

- Get All Diplomas
- Get Diploma by ID
- Create Diploma
- Update Diploma
- Delete Diploma

**8. Statistics** (5 requêtes)

- Get Average Grades
- Get Student Count
- Get Averages Per Course
- Get Student Rankings
- Export Grades to CSV

#### 🔧 Variables de collection :

La collection utilise des variables automatiques pour faciliter les tests :

| Variable      | Description                                        |
| ------------- | -------------------------------------------------- |
| `baseUrl`     | URL de base de l'API (http://localhost:8010)       |
| `authToken`   | Token JWT (sauvegardé automatiquement après login) |
| `studentId`   | ID du dernier étudiant créé                        |
| `courseId`    | ID du dernier cours créé                           |
| `gradeId`     | ID de la dernière note créée                       |
| `professorId` | ID du dernier professeur créé                      |
| `ueId`        | ID de la dernière UE créée                         |
| `diplomaId`   | ID du dernier diplôme créé                         |

#### 📝 Utilisation :

1. **Importer la collection dans Postman**

   - Ouvrir Postman
   - Cliquer sur "Import"
   - Sélectionner le fichier `Student_Management_API.postman_collection.json`

2. **S'authentifier**

   - Exécuter "Login Admin" pour obtenir un token
   - Le token sera automatiquement sauvegardé dans la variable `{{authToken}}`

3. **Tester les endpoints**

   - Toutes les requêtes utilisent automatiquement le token
   - Les IDs sont sauvegardés automatiquement après création
   - Modifier les corps de requête selon vos besoins

4. **Workflow de test recommandé :**
   ```
   1. Login Admin
   2. Get All Students (pour récupérer des IDs)
   3. Get Student by ID (utiliser un ID de l'étape 2)
   4. Get Student Grades
   5. Get All Courses
   6. Create Grade (pour tester la création)
   ```

#### ⚙️ Configuration

**Variable d'environnement Postman :**

- `baseUrl`: `http://localhost:8010`

Si votre serveur tourne sur un autre port, modifiez cette variable dans les paramètres de la collection.

---

## 🚀 Guide de démarrage rapide

### Étape 1 : Initialiser la base de données

```bash
cd backend
node "../Base de données/seedDatabase.js"
```

### Étape 2 : Démarrer le serveur backend

```bash
npm start
```

### Étape 3 : Tester l'API avec Postman

1. Importer la collection Postman
2. Exécuter "Login Admin" pour s'authentifier
3. Tester les différents endpoints

---

## 📊 Structure des données

### Modèle Student

```javascript
{
  id: Number,
  firstname: String,
  lastname: String,
  promotion: String, // M2, M1, L3
  address: {
    street: String,
    city: String,
    zipCode: String,
    country: String
  },
  diploma: ObjectId // Référence au diplôme
}
```

### Modèle Course

```javascript
{
  name: String,
  code: String,
  description: String,
  professor: ObjectId, // Référence au professeur
  referentProfessor: ObjectId
}
```

### Modèle Grade

```javascript
{
  student: ObjectId,
  course: ObjectId,
  grade: Number, // Note sur 20
  date: Date
}
```

### Modèle UE

```javascript
{
  name: String,
  code: String,
  promotion: String,
  creditPoints: Number,
  compensationEnabled: Boolean,
  minAverageForValidation: Number,
  description: String,
  courses: [ObjectId] // Tableau de cours
}
```

---

## 🔐 Sécurité

**Note importante :** Le script de seed contient des mots de passe en clair pour faciliter les tests en développement.

⚠️ **Ne jamais utiliser ce script en production !**

En production :

- Utiliser des mots de passe forts
- Stocker les secrets dans des variables d'environnement
- Activer l'authentification JWT (actuellement désactivée pour les tests)

---

## 🛠️ Maintenance

### Réinitialiser la base de données

```bash
node "../Base de données/seedDatabase.js"
```

Cela supprimera toutes les données existantes et créera un nouvel ensemble de données de test.

### Vérifier les données

Utilisez MongoDB Compass ou mongosh :

```bash
mongosh "mongodb+srv://cluster0.xib1r7a.mongodb.net/student_management"
```

```javascript
// Compter les documents
db.students.countDocuments();
db.courses.countDocuments();
db.grades.countDocuments();
```

---

## 📞 Support

Pour toute question ou problème :

- Vérifier que MongoDB est accessible
- Vérifier les variables d'environnement
- Consulter les logs du serveur backend
- Vérifier que le port 8010 est disponible

---

## 📄 Licence

Projet académique - MBDS CASA
