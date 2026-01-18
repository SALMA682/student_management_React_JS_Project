require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./model/User');
const { Student, Course, Grade, Diploma } = require('./model/schemas');

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/student_management";

// Sample users with different roles
const sampleUsers = [
    {
        email: 'admin@school.com',
        password: 'admin123',
        firstname: 'Admin',
        lastname: 'Principal',
        role: 'ADMIN',
        isVerified: true
    },
    {
        email: 'scolarite@school.com',
        password: 'scolarite123',
        firstname: 'Marie',
        lastname: 'Dupont',
        role: 'SCOLARITE',
        isVerified: true
    },
    {
        email: 'teacher1@school.com',
        password: 'teacher123',
        firstname: 'Jean',
        lastname: 'Martin',
        role: 'TEACHER',
        isVerified: true
    },
    {
        email: 'teacher2@school.com',
        password: 'teacher123',
        firstname: 'Sophie',
        lastname: 'Bernard',
        role: 'TEACHER',
        isVerified: true
    },
    {
        email: 'student1@school.com',
        password: 'student123',
        firstname: 'Pierre',
        lastname: 'Dubois',
        role: 'STUDENT',
        isVerified: true
    },
    {
        email: 'student2@school.com',
        password: 'student123',
        firstname: 'Julie',
        lastname: 'Moreau',
        role: 'STUDENT',
        isVerified: true
    },
    {
        email: 'student3@school.com',
        password: 'student123',
        firstname: 'Thomas',
        lastname: 'Laurent',
        role: 'STUDENT',
        isVerified: true
    }
];

async function seedDatabase() {
    try {
        // Connect to MongoDB
        await mongoose.connect(uri);
        console.log('✅ Connected to MongoDB');

        // Clear existing users (optional - comment out if you want to keep existing data)
        // await User.deleteMany({});
        // console.log('🗑️  Cleared existing users');

        // Create users
        console.log('\n📝 Creating users...');
        const createdUsers = [];

        for (const userData of sampleUsers) {
            // Check if user already exists
            const existingUser = await User.findOne({ email: userData.email });

            if (existingUser) {
                console.log(`⚠️  User ${userData.email} already exists, skipping...`);
                createdUsers.push(existingUser);
            } else {
                const user = new User(userData);

                // Manual hashing since hook was removed
                const bcrypt = require('bcrypt');
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt);

                await user.save();
                console.log(`✅ Created ${userData.role}: ${userData.email} (password: ${userData.password})`);
                createdUsers.push(user);
            }
        }

        // Create sample students linked to user accounts
        console.log('\n📚 Creating sample students...');

        const studentUsers = createdUsers.filter(u => u.role === 'STUDENT');

        for (let i = 0; i < studentUsers.length; i++) {
            const user = studentUsers[i];

            // Check if student already exists
            const existingStudent = await Student.findOne({ email: user.email });

            if (existingStudent) {
                console.log(`⚠️  Student with email ${user.email} already exists, skipping...`);
            } else {
                const student = new Student({
                    id: 1000 + i + 1,
                    firstname: user.firstname,
                    lastname: user.lastname,
                    email: user.email,
                    user: user._id
                });
                await student.save();
                console.log(`✅ Created student: ${student.firstname} ${student.lastname} (ID: ${student.id})`);
            }
        }

        console.log('\n✨ Database seeding completed successfully!');
        console.log('\n📋 Login credentials:');
        console.log('━'.repeat(60));
        console.log('ADMIN:');
        console.log('  Email: admin@school.com');
        console.log('  Password: admin123');
        console.log('\nSCOLARITE:');
        console.log('  Email: scolarite@school.com');
        console.log('  Password: scolarite123');
        console.log('\nTEACHER:');
        console.log('  Email: teacher1@school.com');
        console.log('  Password: teacher123');
        console.log('\nSTUDENT:');
        console.log('  Email: student1@school.com');
        console.log('  Password: student123');
        console.log('━'.repeat(60));

    } catch (error) {
        console.error('❌ Error seeding database:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\n👋 Database connection closed');
        process.exit(0);
    }
}

// Run the seed function
seedDatabase();
