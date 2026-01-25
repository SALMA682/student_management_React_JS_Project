
cd backend
node seedComplete.js
```

Ce script créera :

- ✅ 15+ comptes utilisateurs (admin, scolarité, professeurs, étudiants)
- ✅ 8 professeurs
- ✅ 10 étudiants (différentes promotions: M2, M1, L3)
- ✅ 12 cours avec professeurs assignés
- ✅ 6 UEs (Unités d'Enseignement) avec cours associés
- ✅ 3 diplômes (Master MBDS, Master Info, Licence)
- ✅ 60+ notes générées automatiquement
- ✅ Validations d'UE calculées automatiquement

### 2. Comptes de test créés

Après le seed, vous pouvez vous connecter avec :

| Rôle       | Username      | Password       |
| ---------- | ------------- | -------------- |
| Admin      | `admin`       | `admin123`     |
| Scolarité  | `scolarite`   | `scolarite123` |
| Professeur | `jean.dupont` | `prof123`      |
| Étudiant   | `hiba.hmadad` | `student123`   |

## 📮 Tester l'API avec Postman

### Étape 1 : Importer la collection

1. Ouvrez Postman
2. Cliquez sur **Import**
3. Sélectionnez le fichier `Student_Management_API.postman_collection.json`
4. La collection apparaît dans votre sidebar

### Étape 2 : Authentification

1. **Dossier "Authentication" → "Login Admin"**
   - Cliquez sur **Send**
   - Le token JWT est automatiquement sauvegardé dans `{{authToken}}`
   - Ce token sera utilisé pour toutes les requêtes suivantes

### Étape 3 : Tester les endpoints

La collection est organisée par ressources :

#### 📚 Students

- `GET /api/students` - Liste tous les étudiants
- `GET /api/students/:id` - Détails d'un étudiant
- `POST /api/students` - Créer un étudiant
- `PUT /api/students/:id` - Modifier un étudiant
- `DELETE /api/students/:id` - Supprimer un étudiant

#### 📖 Courses

- `GET /api/courses` - Liste tous les cours
- `GET /api/courses/:id` - Détails d'un cours
- `POST /api/courses` - Créer un cours
- `PUT /api/courses/:id` - Modifier un cours
- `DELETE /api/courses/:id` - Supprimer un cours

#### 📝 Grades

- `GET /api/grades` - Liste toutes les notes
- `POST /api/grades` - Créer une note
- `PUT /api/grades/:id` - Modifier une note
- `DELETE /api/grades/:id` - Supprimer une note

#### 👨‍🏫 Professors

- `GET /api/professors` - Liste tous les professeurs
- `GET /api/professors/:id` - Détails d'un professeur
- `GET /api/professors/:id/courses` - Cours d'un professeur
- `POST /api/professors` - Créer un professeur
- `PUT /api/professors/:id` - Modifier un professeur
- `DELETE /api/professors/:id` - Supprimer un professeur

#### 📋 UEs (Unités d'Enseignement)

- `GET /api/ues` - Liste toutes les UEs
- `GET /api/ues/:id` - Détails d'une UE
- `GET /api/ues/promotion/:promotion` - UEs par promotion
- `GET /api/ues/:id/validations` - Validations d'une UE
- `POST /api/ues` - Créer une UE
- `POST /api/validate-ue` - Valider une UE pour un étudiant
- `PUT /api/ues/:id` - Modifier une UE
- `DELETE /api/ues/:id` - Supprimer une UE

#### 🎓 Diplomas

- `GET /api/diplomas` - Liste tous les diplômes
- `GET /api/diplomas/student/:studentId` - Validation diplôme d'un étudiant
- `POST /api/diplomas` - Créer un diplôme
- `PUT /api/diplomas/:id` - Modifier un diplôme
- `DELETE /api/diplomas/:id` - Supprimer un diplôme

#### 📊 Statistics

- `GET /api/statistics` - Toutes les statistiques
- `GET /api/statistics/average` - Moyenne générale
- `GET /api/statistics/student-count` - Nombre d'étudiants
- `GET /api/statistics/course-count` - Nombre de cours

### Étape 4 : Variables d'environnement

La collection utilise des variables qui se remplissent automatiquement :

- `{{authToken}}` - Token JWT (auto-rempli après login)
- `{{studentId}}` - ID d'un étudiant (à copier manuellement)
- `{{courseId}}` - ID d'un cours (à copier manuellement)
- `{{gradeId}}` - ID d'une note (à copier manuellement)
- `{{professorId}}` - ID d'un professeur (à copier manuellement)
- `{{ueId}}` - ID d'une UE (à copier manuellement)
- `{{diplomaId}}` - ID d'un diplôme (à copier manuellement)

**Comment les utiliser :**

1. Faites `GET /api/students` pour obtenir la liste
2. Copiez l'`_id` d'un étudiant
3. Dans Postman, onglet "Variables" → mettez l'ID dans `studentId`
4. Maintenant vous pouvez utiliser `GET /api/students/{{studentId}}`

## 🔧 Scénarios de test recommandés

### Scénario 1 : Gestion complète d'un étudiant

1. Login Admin
2. Créer un nouvel étudiant
3. Récupérer la liste des étudiants
4. Modifier l'étudiant créé
5. Supprimer l'étudiant

### Scénario 2 : Attribution de notes

1. Login Admin
2. Récupérer un étudiant et un cours
3. Créer une note pour cet étudiant dans ce cours
4. Vérifier les statistiques
5. Valider l'UE correspondante

### Scénario 3 : Vue étudiant

1. Login Student (`hiba.hmadad`)
2. Récupérer ses notes
3. Consulter la validation de son diplôme
4. Voir les UEs de sa promotion

### Scénario 4 : Vue professeur

1. Login Professeur (`jean.dupont`)
2. Voir ses cours
3. Ajouter une note à un étudiant

## 📊 Données générées

Le seed génère des données cohérentes :

### Étudiants par promotion

- **M2** : 4 étudiants (Hiba, Salma, Ahmed, Fatima)
- **M1** : 4 étudiants (Youssef, Amina, Omar, Nadia)
- **L3** : 2 étudiants (Karim, Leila)

### Structure des diplômes

- **Master MBDS** : 3 UEs (Informatique Fondamentale, Développement Logiciel, IA)
- **Master Info Générale** : 3 UEs (Base de Données, Sécurité & Réseaux, Gestion de Projet)
- **Licence Informatique** : À définir

### Notes générées

- Chaque étudiant a entre 6 et 10 notes
- Notes comprises entre 8 et 18/20
- Distribution réaliste

## 🐛 Résolution de problèmes

### Erreur de connexion MongoDB

```
❌ Erreur de connexion: MongoServerError
```

→ Vérifiez que l'URI MongoDB dans `seedComplete.js` est correct

### Token expiré

```
401 Unauthorized - Token invalid or expired
```

→ Refaites un Login pour obtenir un nouveau token

### Variable non définie

```
{{studentId}} not found
```

→ Copiez manuellement l'ID depuis une réponse GET

## 📝 Notes importantes

1. **Authentification** : Toutes les routes sauf `/api/auth/*` nécessitent un token JWT
2. **Format des dates** : ISO 8601 (ex: `2024-01-15T10:00:00.000Z`)
3. **IDs MongoDB** : Format ObjectId (ex: `507f1f77bcf86cd799439011`)
4. **Validation** : Les champs requis sont validés par le middleware

## 🎯 Prochaines étapes

1. ✅ Peupler la base avec `node seedComplete.js`
2. ✅ Importer la collection Postman
3. ✅ Tester l'authentification
4. ✅ Parcourir tous les endpoints
5. ✅ Créer vos propres scénarios de test

Bonne utilisation de l'API ! 🚀
