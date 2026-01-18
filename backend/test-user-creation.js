require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./model/User');

const testUser = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Try to create a user
        const user = new User({
            email: 'debug@test.com',
            password: 'password123',
            firstname: 'Debug',
            lastname: 'Test',
            role: 'STUDENT'
        });

        console.log('User object created, attempting to save...');
        await user.save();
        console.log('✅ User saved successfully!');
        
        // Clean up
        await User.deleteOne({ email: 'debug@test.com' });
        console.log('✅ Test user deleted');
        
        process.exit(0);
    } catch (error) {
        console.log('❌ Error:', error.message);
        console.log('Full error:', error);
        process.exit(1);
    }
};

testUser();
