// Test script to debug user creation
const mongoose = require('mongoose');
const User = require('./model/User');

const uri = "mongodb+srv://hibahmadad12_db_user:ydJaQOYZUB6w4WAf@cluster0.xib1r7a.mongodb.net/student_management?retryWrites=true&w=majority";

async function testUserCreation() {
    try {
        await mongoose.connect(uri);
        console.log('✅ Connected to MongoDB');

        // Try to create a user
        const testUser = new User({
            email: 'debug-test@example.com',
            password: 'password123456',
            firstname: 'Debug',
            lastname: 'Test',
            role: 'STUDENT'
        });

        console.log('Attempting to save user...');
        const savedUser = await testUser.save();
        console.log('✅ User saved successfully!', savedUser._id);

        // Clean up
        await User.deleteOne({ _id: savedUser._id });
        console.log('✅ Test user deleted');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('Full error:', error);
        process.exit(1);
    }
}

testUserCreation();
