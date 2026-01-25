const request = require('supertest');
const app = require('../server');
const { Student } = require('../model/schemas');

describe('Student API Endpoints', () => {
    let authToken;
    let studentId;

    beforeAll(async () => {
        // Ensure admin user exists
        const adminData = {
            email: 'admin@school.com',
            password: 'admin123',
            firstname: 'Admin',
            lastname: 'Principal',
            role: 'ADMIN'
        };

        // Try to register (ignore error if exists)
        await request(app).post('/api/auth/register').send(adminData);

        // Login to get token
        const loginRes = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'admin@school.com',
                password: 'admin123'
            });
        authToken = loginRes.body.token;
        console.log('Auth Token obtained:', authToken ? '✅' : '❌');
    });

    it('should fetch all students', async () => {
        const res = await request(app)
            .get('/api/students')
            .set('Authorization', `Bearer ${authToken}`);

        expect(res.statusCode).toEqual(200);
        expect(Array.isArray(res.body)).toBeTruthy();
    });

    it('should create a new student', async () => {
        const newStudent = {
            firstname: 'Test',
            lastname: 'Student',
            email: `test_student_${Date.now()}@test.com`,
            promotion: 'M1',
            address: '123 Test St'
        };

        const res = await request(app)
            .post('/api/students')
            .set('Authorization', `Bearer ${authToken}`)
            .send(newStudent);

        expect(res.statusCode).toEqual(201);
        expect(res.body.firstname).toEqual('Test');
        studentId = res.body._id || res.body.id;
    });

    it('should fetch a student by ID', async () => {
        const res = await request(app)
            .get(`/api/students/${studentId}`)
            .set('Authorization', `Bearer ${authToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.firstname).toEqual('Test');
    });

    it('should update a student', async () => {
        const res = await request(app)
            .put(`/api/students/${studentId}`)
            .set('Authorization', `Bearer ${authToken}`)
            .send({ firstname: 'Updated' });

        expect(res.statusCode).toEqual(200);
        expect(res.body.firstname).toEqual('Updated');
    });

    it('should delete a student', async () => {
        const res = await request(app)
            .delete(`/api/students/${studentId}`)
            .set('Authorization', `Bearer ${authToken}`);

        expect(res.statusCode).toEqual(200);
    });
});
