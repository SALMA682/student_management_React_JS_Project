const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

// Test MongoDB connection
const uri = process.env.MONGODB_URI;
console.log('Testing MongoDB connection...');
console.log('URI exists:', !!uri);

mongoose.connect(uri).then(
    () => {
        console.log('✅ MongoDB connection successful');

        // Test User model
        const User = require('./model/User');
        console.log('✅ User model loaded');

        // Test creating a user
        const testUser = new User({
            email: 'test@example.com',
            password: 'password123',
            firstname: 'Test',
            lastname: 'User',
            role: 'STUDENT'
        });

        testUser.save().then(() => {
            console.log('✅ Test user created successfully');
            process.exit(0);
        }).catch(err => {
            console.log('❌ Error creating user:', err.message);
            process.exit(1);
        });
    },
    (err) => {
        console.log('❌ MongoDB connection failed:', err.message);
        process.exit(1);
    }
);
