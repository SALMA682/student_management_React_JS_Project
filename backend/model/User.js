const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: function () { return !this.ssoId; }
    },
    role: {
        type: String,
        enum: ['ADMIN', 'SCOLARITE', 'TEACHER', 'STUDENT'],
        default: 'STUDENT'
    },
    firstname: String,
    lastname: String,
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationToken: String,
    otpSecret: String,
    isOtpEnabled: {
        type: Boolean,
        default: false
    },
    ssoProvider: String,
    ssoId: String,
    mustChangePassword: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

// ✅ Pre-save hook to hash password
UserSchema.pre('save', async function () {
    // Only hash if password is modified or new
    if (!this.isModified('password')) return;

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    } catch (err) {
        throw err;
    }
});

// ✅ Method to compare password
UserSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);