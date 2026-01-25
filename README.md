# 🎓 Graduation Project – Système de Gestion Académique (SGA)

Une plateforme web robuste et moderne pour la gestion centralisée des entités académiques, offrant une expérience utilisateur premium et des fonctionnalités analytiques avancées.

## 👥 Équipe de Développement
- **Ighirouaiour Salma**
- **Hmadad Hiba**
- **Amadiaz Jaafar**

---

## 🏗️ Architecture Technique Globale

Le projet repose sur la **MERN Stack**, favorisant une modularité totale et une scalabilité horizontale.

### 🔹 Backend (Node.js + Express + MongoDB)
Conçu comme une API REST stateless s'appuyant sur des middlewares pour la sécurité et la validation.
- **Modélisation (Mongoose)** : Schémas rigoureux pour les `Students`, `Professors`, `Courses` (Matières), `UE` (Unités d'Enseignement), `Grades` (Notes) et `Diplomas`.
- **Authentification Hybride** : Support du login classique (JWT avec expiration) et du SSO Google (Passport.js).
- **Couche Middleware** : 
    - `authMiddleware` : Validation du token JWT et injection du contexte utilisateur.
    - `validation` : Validation des données entrantes (Joi/Manuel) avant persistance en base.
- **Services de Fichiers** : Stockage local des photos et syllabus via Multer, avec service statique Express.
- **Reporting** : Utilisation de `PDFKit` pour la génération à la volée de bulletins et de syllabus PDF stylisés.

### 🔹 Frontend (React + Vite + Material UI)
Une Simple Page Application (SPA) réactive privilégiant les performances et l'esthétique.
- **Vite** : Bundle ultra-rapide et Hot Module Replacement (HMR).
- **Material UI (MUI) v7** : Utilisation intensive du système de thèmes pour le mode Sombre/Clair.
- **Design System** : Approche "Glassmorphism" avec des composants translucides, des flous d'arrière-plan (`backdrop-filter`) et des dégradés dynamiques.
- **Routage Avancé** : Gestion des accès par rôle via des composants `ProtectedRoute` et `RoleRedirect`.
- **Hooks & Context** : Utilisation de `useAuth` et `useColorMode` pour une gestion globale de l'état de l'application.

---

## 🛠️ Modèle de Données (Aperçu)

Le système gère des relations complexes pour respecter les règles académiques :
- **UE (Unité d'Enseignement)** : Regroupe plusieurs matières avec un professeur référent.
- **Matière** : Liée à un professeur principal et contenant un syllabus PDF généré dynamiquement.
- **Note** : Relation tripartite entre un Étudiant, une Matière et une Valeur numérique.
- **Diplôme** : Conditionné par la validation de toutes les UE associées (moyenne UE >= 10, sans note éliminatoire).

---

##   Modules Fonctionnels Implémentés

### 1. Gestion des Ressources (CRUD)
Interfaces dédiées pour l'administration des Étudiants, Professeurs et Matières, incluant l'upload de photos de profil et la documentation (Syllabus).

### 2. Système de Notation & Validation
- Saisie et modification des notes par les professeurs ou la scolarité.
- Calcul automatique des moyennes par matière.
- Moteur de validation des UE et des Diplômes basé sur les règles métier académiques.

### 3. Tableaux de Bord (Dashboards) Dynamiques
- **Admin** : Vue holistique sur les statistiques globales (effectifs, moyennes générales).
- **Scolarité** : Monitoring des taux de réussite et de l'activité des étudiants.
- **Enseignant** : Gestion des matières assignées et suivi des notes saisies.
- **Étudiant** : Visualisation de la progression pédagogique et consultation des notes.

### 4. Rapports & Exportation
- Génération automatique de **Bulletins de Notes PDF** pour les étudiants.
- Génération de **Syllabus PDF** pour chaque matière.
- Export CSV des statistiques de notes pour analyse externe.

---

## 🚀 Installation & Déploiement

### Pré-requis
- Node.js >= 20
- MongoDB (Atlas ou Local)

### Lancement Rapide (Mode Dev)

1. **Cloner le projet**
2. **Configurer le Backend** :
   ```bash
   cd backend
   npm install
   node server.js
   ```
   *L'API sera disponible sur http://localhost:8010*

3. **Configurer le Frontend** :
   ```bash
   # Depuis la racine
   npm install
   npm run dev
   ```
   *L'interface sera accessible sur http://localhost:5173*

---

##   Sécurité & Performance
- Mots de passe hachés avec **bcrypt**.
- Protection contre les injections MongoDB via validation de schéma.
- Routes API protégées par des gardes JWT.
- Optimisation des assets frontend avec le build Vite.

---

## 🔐 Identifiants de Test

### Administrateur
- **Email** : [admin1@gmail.com]`
- **Mot de passe** : `admin1234`

### Étudiant
- **Email** : [salma@gmail.com]`
- **Mot de passe** : `student1234`

### Professeur
- **Email** : [prof@gmail.com]`
- **Mot de passe** : `prof1234`

## Scolarité
- **Email** : [scolarite@gmail.com]`
- **Mot de passe** : `scolarite1234`
---
## Diagramme de classe UML 

![alt text](DiagrammeUML\StudentManagementUML.png)

*Projet développé dans le cadre du cursus académique - 2026.*
