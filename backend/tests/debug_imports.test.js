describe('Debug Imports', () => {
    it('should import User model', () => {
        require('../model/User');
        expect(true).toBe(true);
    });

    it('should import schemas', () => {
        require('../model/schemas');
        expect(true).toBe(true);
    });

    it('should import auth routes', () => {
        require('../routes/auth');
        expect(true).toBe(true);
    });

    it('should import students routes', () => {
        require('../routes/students');
        expect(true).toBe(true);
    });

    it('should import courses routes', () => {
        require('../routes/courses');
        expect(true).toBe(true);
    });

    it('should import grades routes', () => {
        require('../routes/grades');
        expect(true).toBe(true);
    });

    it('should import diplomas routes', () => {
        require('../routes/diplomas');
        expect(true).toBe(true);
    });

    it('should import statistics routes', () => {
        require('../routes/statistics');
        expect(true).toBe(true);
    });
});
