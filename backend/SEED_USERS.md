# Seed Database with Sample Users

## Quick Start

Pour alimenter la base de données avec des utilisateurs de test ayant différents rôles :

```bash
cd backend
npm run seed:users
```

## Utilisateurs créés

Le script crée automatiquement les utilisateurs suivants :

### 👨‍💼 Administrateur
- **Email:** admin@school.com
- **Password:** admin123
- **Rôle:** ADMIN

### 📋 Scolarité
- **Email:** scolarite@school.com
- **Password:** scolarite123
- **Rôle:** SCOLARITE

### 👨‍🏫 Enseignants
- **Email:** teacher1@school.com
- **Password:** teacher123
- **Rôle:** TEACHER

- **Email:** teacher2@school.com
- **Password:** teacher123
- **Rôle:** TEACHER

### 🎓 Étudiants
- **Email:** student1@school.com
- **Password:** student123
- **Rôle:** STUDENT
- **ID Étudiant:** 1001

- **Email:** student2@school.com
- **Password:** student123
- **Rôle:** STUDENT
- **ID Étudiant:** 1002

- **Email:** student3@school.com
- **Password:** student123
- **Rôle:** STUDENT
- **ID Étudiant:** 1003

## Fonctionnalités

✅ Crée des utilisateurs avec différents rôles
✅ Lie automatiquement les étudiants à leurs comptes utilisateurs
✅ Vérifie si les utilisateurs existent déjà (évite les doublons)
✅ Affiche les credentials après création

## Formulaire d'inscription

Le formulaire d'inscription (`/login` → "S'inscrire") inclut maintenant :

- **Prénom** et **Nom**
- **Email** (unique)
- **Mot de passe** (minimum 6 caractères)
- **Rôle** (liste déroulante) :
  - Étudiant
  - Enseignant
  - Scolarité
  - Administrateur

## Personnalisation

Pour ajouter plus d'utilisateurs, modifiez le fichier `backend/seedUsers.js` :

```javascript
const sampleUsers = [
    {
        email: 'votre.email@school.com',
        password: 'votre_password',
        firstname: 'Prénom',
        lastname: 'Nom',
        role: 'STUDENT', // ou 'TEACHER', 'SCOLARITE', 'ADMIN'
        isVerified: true
    },
    // ... ajoutez plus d'utilisateurs
];
```

Puis relancez le script :
```bash
npm run seed:users
```

## Notes

- Les mots de passe sont automatiquement hashés avec bcrypt
- Les utilisateurs sont marqués comme vérifiés (`isVerified: true`)
- Les étudiants reçoivent automatiquement un ID unique (1001, 1002, etc.)
- Le script ne supprime pas les données existantes par défaut
