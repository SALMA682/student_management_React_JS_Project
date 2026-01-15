# Conflits Git à Résoudre

Il reste **16 conflits** dans les fichiers backend. Voici la liste :

## Fichiers avec conflits :

1. **backend/routes/courses.js** - 2 conflits (lignes 1 et 116)
2. **backend/routes/students.js** - 3 conflits (lignes 1, 165, 282)
3. **backend/routes/grades.js** - 2 conflits (lignes 1 et 114)
4. **backend/routes/statistics.js** - 1 conflit (ligne 247)
5. **backend/seed.js** - 8 conflits (lignes 11, 21, 145, 167, 177, 218, 227, 254)

## Comment résoudre :

Dans chaque fichier, cherchez les marqueurs :

```
<<<<<<< HEAD
... votre code ...
=======
... code origin/master ...
>>>>>>> origin/master
```

**Recommandation** : Gardez la version `origin/master` (entre `=======` et `>>>>>>>`) car elle contient les fonctionnalités UEs et Diplômes.

Pour supprimer un conflit :

1. Supprimez les lignes `<<<<<<< HEAD`
2. Supprimez votre ancien code (HEAD)
3. Supprimez la ligne `=======`
4. Supprimez la ligne `>>>>>>> origin/master`
5. Gardez le code de origin/master

Une fois terminé, lancez : `npm start` dans le dossier backend
