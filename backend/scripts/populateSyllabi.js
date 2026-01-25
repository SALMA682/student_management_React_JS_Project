const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { Course } = require('../model/schemas'); // Adjust path as needed

// MongoDB Connection
const uri = "mongodb+srv://hibahmadad12_db_user:ydJaQOYZUB6w4WAf@cluster0.xib1r7a.mongodb.net/student_management?retryWrites=true&w=majority";

mongoose.connect(uri)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => {
        console.error('❌ MongoDB Connection Error:', err);
        process.exit(1);
    });

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const PDFDocument = require('pdfkit');

const generateSyllabusPDF = (course, filePath) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument();
        const stream = fs.createWriteStream(filePath);

        doc.pipe(stream);

        // Header
        doc.fontSize(24).fillColor('#2c3e50').text('SYLLABUS DU COURS', { align: 'center' });
        doc.moveDown();
        doc.fontSize(16).text(`${course.name} (${course.code || 'N/A'})`, { align: 'center' });
        doc.fontSize(12).text(`Date de génération: ${new Date().toLocaleDateString('fr-FR')}`, { align: 'center' });
        doc.moveDown(2);

        // Styling helper
        const addSection = (title, content) => {
            doc.fontSize(14).fillColor('#2980b9').text(title.toUpperCase(), { underline: true });
            doc.moveDown(0.5);
            doc.fontSize(11).fillColor('#2c3e50').text(content, { align: 'justify' });
            doc.moveDown(1.5);
        };

        // Sections
        addSection('1. Objectifs du Cours',
            `Ce cours vise à fournir aux étudiants une compréhension approfondie des concepts fondamentaux de ${course.name}. ` +
            `À la fin de ce module, les étudiants seront capables de maîtriser les compétences clés associées à cette discipline.`);

        addSection('2. Contenu Pédagogique',
            `- Introduction et concepts de base\n` +
            `- Approfondissement théorique\n` +
            `- Études de cas pratiques\n` +
            `- Travaux dirigés et projets de groupe\n` +
            `- Synthèse et évaluation des acquis`);

        addSection('3. Méthodologie',
            `Le cours alternera entre exposés théoriques, discussions interactives et exercices pratiques. ` +
            `La participation active est encouragée pour favoriser l'apprentissage.`);

        addSection('4. Évaluation',
            `- Contrôle continu : 40%\n- Examen final : 60%`);

        addSection('5. Bibliographie',
            `- Ouvrages de référence académiques\n` +
            `- Articles de recherche récents\n` +
            `- Ressources en ligne recommandées`);

        // Footer
        doc.moveDown(2);
        doc.fontSize(12).fillColor('#27ae60').text('Bon courage pour ce semestre !', { align: 'center' });

        doc.end();

        stream.on('finish', resolve);
        stream.on('error', reject);
    });
};

const populateSyllabi = async () => {
    try {
        const courses = await Course.find();
        console.log(`Found ${courses.length} courses.`);

        for (const course of courses) {
            const fileName = `syllabus_${course.code || course._id}_${Date.now()}.pdf`; // .pdf extension
            const filePath = path.join(uploadsDir, fileName);
            const fileUrl = `/api/uploads/${fileName}`;

            // Generate PDF
            await generateSyllabusPDF(course, filePath);
            console.log(`📄 Generated PDF syllabus for ${course.name}: ${fileName}`);

            // Update course in DB
            course.syllabus = fileUrl;
            await course.save();
            console.log(`✅ Updated course record for ${course.name}`);
        }

        console.log('\n🎉 All courses have been updated with a PDF syllabus file.');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error populating syllabi:', error);
        process.exit(1);
    }
};

populateSyllabi();
