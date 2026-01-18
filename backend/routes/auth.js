const express = require('express');
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const User = require('../model/User');
const { verifyToken } = require('../middleware/authMiddleware');
const { validateAuth } = require('../middleware/validation');

const router = express.Router();
const JWT_SECRET = 'votre_super_secret_jwt_2026_production_key';

// REGISTER - Version avec logs de débogage
router.post('/register', async (req, res, next) => {
    try {
        console.log('📝 Registration attempt:', req.body);
        const { email, password, firstname, lastname, role } = req.body;

        // Basic validation
        if (!email || !password) {
            console.log('❌ Missing email or password');
            return res.status(400).json({ message: "Email et mot de passe requis" });
        }

        if (password.length < 6) {
            console.log('❌ Password too short');
            return res.status(400).json({ message: "Le mot de passe doit contenir au moins 6 caractères" });
        }

        // Check if user exists
        console.log('🔍 Checking if user exists...');
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            console.log('❌ User already exists');
            return res.status(400).json({ message: "Email déjà utilisé" });
        }

        // Create new user - password will be hashed by the pre-save hook
        console.log('✨ Creating new user...');
        console.log('  - Plain password:', password);

        const newUser = new User({
            email,
            password, // Will be hashed by pre-save hook
            firstname: firstname || 'User',
            lastname: lastname || 'Name',
            role: role || 'STUDENT'
        });

        console.log('💾 Saving user to database...');
        console.log('  - Password before save:', newUser.password);

        await newUser.save(); // The pre-save hook will hash the password here

        console.log('✅ User saved successfully!');
        console.log('  - Password after save:', newUser.password);
        console.log('  - Is hashed?', newUser.password.startsWith('$2'));

        res.status(201).json({
            message: "Compte créé avec succès !",
            user: {
                id: newUser._id,
                email: newUser.email,
                firstname: newUser.firstname,
                lastname: newUser.lastname,
                role: newUser.role
            }
        });
    } catch (err) {
        console.error('❌ Registration error:', err);
        console.error('Error details:', err.message);
        console.error('Stack:', err.stack);
        res.status(500).json({ message: "Erreur lors de l'inscription", error: err.message });
    }
});
// LOGIN - Version de débogage
router.post('/login', async (req, res, next) => {
    try {
        console.log('🔐 Login attempt:', { email: req.body.email });
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            console.log('❌ User not found');
            return res.status(404).json({ message: "Utilisateur non trouvé" });
        }

        // 🔍 DEBUGGING - Voir le mot de passe hashé
        console.log('📊 Password Debug:');
        console.log('  - Password entered:', password);
        console.log('  - Password in DB:', user.password);
        console.log('  - Password length in DB:', user.password.length);
        console.log('  - Looks like bcrypt hash?', user.password.startsWith('$2'));

        console.log('🔍 Comparing passwords...');
        const isMatch = await user.comparePassword(password);
        console.log('  - Comparison result:', isMatch);

        if (!isMatch) {
            console.log('❌ Password mismatch');
            return res.status(400).json({ message: "Mot de passe incorrect" });
        }

        console.log('✅ Password match!');

        // OTP Check if enabled
        if (user.isOtpEnabled) {
            console.log('🔒 OTP required');
            return res.json({
                message: "OTP requis",
                requireOtp: true,
                userId: user._id
            });
        }

        // Generate Token
        const token = jwt.sign(
            { id: user._id, role: user.role, email: user.email },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log('✅ Login successful');
        res.json({
            token,
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                firstname: user.firstname,
                lastname: user.lastname
            }
        });

    } catch (err) {
        console.error('❌ Login error:', err);
        res.status(500).json({ message: "Erreur connexion", error: err.message });
    }
});

// VERIFY OTP (2nd step login or enable)
router.post('/verify-otp', async (req, res, next) => {
    try {
        const { userId, token, isSetup } = req.body;
        const user = await User.findById(userId);

        if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

        const verified = speakeasy.totp.verify({
            secret: user.otpSecret,
            encoding: 'base32',
            token: token
        });

        if (verified) {
            if (isSetup) {
                user.isOtpEnabled = true;
                await user.save();
                return res.json({ message: "2FA activé avec succès" });
            }

            // Normal login flow
            const jwtToken = jwt.sign(
                { id: user._id, role: user.role, email: user.email },
                JWT_SECRET,
                { expiresIn: '24h' }
            );
            return res.json({
                token: jwtToken,
                user: {
                    id: user._id,
                    email: user.email,
                    role: user.role,
                    firstname: user.firstname,
                    lastname: user.lastname
                }
            });
        } else {
            res.status(400).json({ message: "Code OTP invalide" });
        }
    } catch (err) {
        console.error('❌ OTP verification error:', err);
        res.status(500).json({ message: "Erreur OTP", error: err.message });
    }
});

// SETUP OTP (Generate Secret)
router.post('/setup-otp', verifyToken, async (req, res, next) => {
    try {
        const secret = speakeasy.generateSecret({ length: 20 });
        const user = await User.findById(req.user.id);

        user.otpSecret = secret.base32;
        await user.save();

        res.json({
            secret: secret.base32,
            otpauth_url: secret.otpauth_url
        });
    } catch (err) {
        console.error('❌ OTP setup error:', err);
        res.status(500).json({ message: "Erreur Setup OTP", error: err.message });
    }
});

module.exports = router;