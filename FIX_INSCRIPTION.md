# Fix pour l'inscription

## Problème
Erreur 500 lors de l'inscription

## Solution appliquée

1. **Simplifié la route d'inscription** - Enlevé la validation middleware stricte
2. **Ajouté des logs détaillés** pour voir exactement où ça plante
3. **Valeurs par défaut** pour firstname/lastname si non fournis

## Pour tester

1. **Redémarrez le serveur backend** (important !)
   ```bash
   # Arrêtez le serveur (Ctrl+C)
   # Puis relancez
   cd backend
   node server.js
   ```

2. **Allez sur** `http://localhost:5173/login`

3. **Cliquez sur "S'inscrire"**

4. **Remplissez** :
   - Email: test@example.com
   - Mot de passe: password123 (au moins 6 caractères)
   - Prénom: Test
   - Nom: User
   - Rôle: Étudiant

5. **Cliquez sur "S'inscrire"**

6. **Regardez la console du terminal backend** - vous verrez :
   - 📝 Registration attempt: {...}
   - 🔍 Checking if user exists...
   - ✨ Creating new user...
   - 💾 Saving user to database...
   - ✅ User saved successfully! OU ❌ Error details

## Si ça ne marche toujours pas

Regardez les logs dans le terminal backend et dites-moi exactement ce qui s'affiche après "💾 Saving user to database..."
