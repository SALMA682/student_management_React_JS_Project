const mongoose = require('mongoose');
const User = require('./model/User');

const uri = "mongodb+srv://hibahmadad12_db_user:ydJaQOYZUB6w4WAf@cluster0.xib1r7a.mongodb.net/student_management?retryWrites=true&w=majority";

async function createCollection() {
    try {
        console.log('🔄 Connexion à MongoDB...');
        await mongoose.connect(uri);
        console.log('✅ Connecté !');

        // Créer la collection avec les indexes
        console.log('📦 Création de la collection users...');
        await User.createCollection();

        // Créer l'index unique sur email
        console.log('🔑 Création de l\'index unique sur email...');
        await User.collection.createIndex({ email: 1 }, { unique: true });

        console.log('✅ Collection users créée avec succès !');

        // Vérifier
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('📚 Collections disponibles:', collections.map(c => c.name));

        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error('❌ Erreur:', err);
        process.exit(1);
    }
}

createCollection();