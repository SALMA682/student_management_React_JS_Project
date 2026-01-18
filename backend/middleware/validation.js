const validateStudent = (req, res, next) => {
    const { id, firstname, lastname } = req.body;

    if (!id || typeof id !== 'number') {
        return res.status(400).json({ error: 'ID is required and must be a number' });
    }

    if (!firstname || typeof firstname !== 'string' || firstname.trim().length === 0) {
        return res.status(400).json({ error: 'Firstname is required and must be a valid string' });
    }

    if (!lastname || typeof lastname !== 'string' || lastname.trim().length === 0) {
        return res.status(400).json({ error: 'Lastname is required and must be a valid string' });
    }

    // Optional email validation
    if (req.body.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(req.body.email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }
    }

    next();
};

const validateCourse = (req, res, next) => {
    const { name, code } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({ error: 'Course name is required' });
    }

    if (!code || typeof code !== 'string' || code.trim().length === 0) {
        return res.status(400).json({ error: 'Course code is required' });
    }

    next();
};

const validateGrade = (req, res, next) => {
    const { student, course, grade } = req.body;

    if (!student) {
        return res.status(400).json({ error: 'Student ID is required' });
    }

    if (!course) {
        return res.status(400).json({ error: 'Course ID is required' });
    }

    if (grade === undefined || grade === null) {
        return res.status(400).json({ error: 'Grade is required' });
    }

    if (typeof grade !== 'number' || grade < 0 || grade > 20) {
        return res.status(400).json({ error: 'Grade must be a number between 0 and 20' });
    }

    next();
};

const validateAuth = (req, res, next) => {
    const { email, password } = req.body;

    if (!email || typeof email !== 'string') {
        return res.status(400).json({ message: 'Email is required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
        return res.status(400).json({ message: 'Password is required and must be at least 6 characters' });
    }

    next();
};

module.exports = {
    validateStudent,
    validateCourse,
    validateGrade,
    validateAuth
};
