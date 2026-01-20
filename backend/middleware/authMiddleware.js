const jwt = require('jsonwebtoken');

const JWT_SECRET = 'votre_super_secret_jwt_2026_production_key';

// Middleware to verify Token
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    console.log(`🛡️ [AuthMiddleware] Verification for ${req.method} ${req.originalUrl}`);
    console.log(`   Headers[authorization]:`, token);

    if (!token) {
        console.log(`   ❌ No token found -> 403`);
        return res.status(403).json({ message: "Un token est requis pour l'authentification" });
    }

    try {
        const decoded = jwt.verify(token.split(' ')[1], JWT_SECRET); // Bearer TOKEN
        console.log(`   ✅ Token Valid. User: ${decoded.id} (${decoded.role})`);
        req.user = decoded;
    } catch (err) {
        console.log(`   ❌ Token Invalid:`, err.message);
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
