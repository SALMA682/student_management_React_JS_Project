const mongoose = require('mongoose');
// const { MongoMemoryServer } = require('mongodb-memory-server');

// Using the real DB for now as setting up Memory Server might be complex given existing deps
// Ideally we mock this, but for integration tests on existing DB, we need to be careful.
// WAIT - I should try to use a separate test database if possible.
// For this environment, let's use a distinct test database URI.

require('dotenv').config();

const TEST_URI = "mongodb+srv://hibahmadad12_db_user:ydJaQOYZUB6w4WAf@cluster0.xib1r7a.mongodb.net/test_student_management?retryWrites=true&w=majority";

beforeAll(async () => {
    // Disconnect if already connected (e.g. by server.js import)
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }
    await mongoose.connect(TEST_URI);
});

afterAll(async () => {
    await mongoose.connection.close();
});
