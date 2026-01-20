const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../model/User');
require('dotenv').config();

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'PLACEHOLDER_CLIENT_ID',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'PLACEHOLDER_CLIENT_SECRET',
    callbackURL: "/api/auth/google/callback"
},
    async (accessToken, refreshToken, profile, done) => {
        try {
            // Check if user exists
            let user = await User.findOne({ ssoId: profile.id, ssoProvider: 'google' });

            if (!user) {
                // Check if email already exists
                const email = profile.emails[0].value;
                user = await User.findOne({ email });

                if (user) {
                    // Link account
                    user.ssoId = profile.id;
                    user.ssoProvider = 'google';
                    await user.save();
                } else {
                    // Create new user
                    user = new User({
                        ssoId: profile.id,
                        ssoProvider: 'google',
                        email: email,
                        firstname: profile.name.givenName,
                        lastname: profile.name.familyName,
                        role: 'STUDENT',
                        isVerified: true
                    });
                    await user.save();
                }
            }
            return done(null, user);
        } catch (err) {
            return done(err, null);
        }
    }
));

module.exports = passport;
