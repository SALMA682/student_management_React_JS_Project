const request = require('supertest');
const app = require('../server');
const User = require('../model/User');
const mongoose = require('mongoose');

describe('Auth Endpoints', () => {

    // Clean up users before tests
    beforeEach(async () => {
        await User.deleteMany({ email: /@test.com$/ });
    });

    const testUser = {
        email: 'jest_test@test.com',
        password: 'password123',
        firstname: 'Jest',
        lastname: 'Test',
        role: 'STUDENT'
    };

    it('should register a new user', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send(testUser);

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('user');
        expect(res.body.user.email).toEqual(testUser.email);
    });

    it('should login with valid credentials', async () => {
        // Register first
        await request(app).post('/api/auth/register').send(testUser);

        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: testUser.email,
                password: testUser.password
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('token');
    });

    it('should reject login with invalid credentials', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'wrong@test.com',
                password: 'wrongpassword'
            });

        expect(res.statusCode).toEqual(404); // 404 per implementation
    });
});
