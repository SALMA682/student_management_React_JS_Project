# Guide de Débogage - Inscription

## Problème
Le bouton "S'inscrire" ne fonctionne pas - rien ne se passe quand on clique dessus.

## Étapes de débogage ajoutées

### 1. Console Logging
J'ai ajouté des `console.log` dans :
- `LoginPage.jsx` - fonction `handleSubmit`
- `AuthContext.jsx` - fonction `register`

### 2. Comment tester

1. **Ouvrez la console du navigateur** (F12 → Console)

2. **Allez sur** `http://localhost:5173/login`

3. **Cliquez sur "S'inscrire"** pour passer en mode inscription

4. **Remplissez le formulaire** :
   - Email: test@example.com
   - Mot de passe: password123
   - Prénom: Test
   - Nom: User
   - Rôle: Étudiant

5. **Cliquez sur "S'inscrire"**

6. **Regardez la console** - vous devriez voir :
   ```
   Form submitted {isLogin: false, email: "test@example.com", ...}
   Attempting registration with: {email: "test@example.com", ...}
   AuthContext register called with: {email: "test@example.com", ...}
   API URL: http://localhost:8010/api/auth/register
   Response status: 201 (ou autre)
   Response data: {...}
   ```

### 3. Scénarios possibles

#### ✅ Si vous voyez "Form submitted"
Le formulaire fonctionne, le problème est dans l'API

#### ❌ Si vous ne voyez RIEN
Problèmes possibles :
- Le bouton n'est pas dans le `<form>`
- Le `onSubmit` n'est pas attaché
- JavaScript est désactivé
- Erreur de syntaxe React

#### ⚠️ Si vous voyez une erreur réseau
- Le backend n'est pas démarré
- CORS bloque la requête
- URL incorrecte

#### ⚠️ Si vous voyez "Response status: 500"
- Problème avec MongoDB
- Problème avec bcrypt
- Erreur dans le modèle User

## Vérifications rapides

### Backend est-il démarré ?
```bash
# Dans le terminal backend, vous devriez voir:
Serveur démarré sur http://localhost:8010
Connexion à la base OK
```

### Frontend est-il démarré ?
```bash
# Dans le terminal frontend, vous devriez voir:
VITE v... ready in ...ms
➜  Local:   http://localhost:5173/
```

### Test direct de l'API
Ouvrez un nouveau terminal et testez :
```bash
curl -X POST http://localhost:8010/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"curl@test.com","password":"password123","firstname":"Curl","lastname":"Test","role":"STUDENT"}'
```

Si cela fonctionne, le problème est côté frontend.
Si cela échoue, le problème est côté backend.

## Prochaines étapes

Une fois que vous avez testé et regardé la console, dites-moi ce que vous voyez et je pourrai identifier le problème exact !
