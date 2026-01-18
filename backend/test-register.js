// Simple test script to verify registration endpoint
const testRegistration = async () => {
    try {
        const response = await fetch('http://localhost:8010/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'testuser@example.com',
                password: 'password123',
                firstname: 'Test',
                lastname: 'User',
                role: 'STUDENT'
            })
        });

        const data = await response.json();
        console.log('Status:', response.status);
        console.log('Response:', data);

        if (response.ok) {
            console.log('✅ Registration successful!');
        } else {
            console.log('❌ Registration failed:', data.message || data.error);
        }
    } catch (error) {
        console.log('❌ Network error:', error.message);
    }
};

testRegistration();
