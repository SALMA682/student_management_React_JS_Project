const jwt = require('jsonwebtoken');

const JWT_SECRET = 'votre_super_secret_jwt_2026_production_key';

// Middleware to verify Token
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];

    if (!token) {
        return res.status(403).json({ message: "Un token est requis pour l'authentification" });
    }

    try {
        const decoded = jwt.verify(token.split(' ')[1], JWT_SECRET); // Bearer TOKEN
        req.user = decoded;
    } catch (err) {
        return res.status(401).json({ message: "Token invalide" });
    }
    return next();
};

// Middleware to check Role
const checkRole = (roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Accès refusé : Rôle insuffisant" });
        }
        next();
    };
};

module.exports = { verifyToken, checkRole };
