// ================================================
// userModel.js
// Mongoose schema for a User who must verify
// their email address before they can log in
// ================================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs"); // used to hash passwords before saving

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,      // no two users can share an email
            trim: true,
            lowercase: true
        },

        password: {
            type: String,
            required: true,
            select: false       // never return password in queries by default
        },

        // ---- EMAIL VERIFICATION FIELDS (OTP based) ----

        isVerified: {
            type: Boolean,
            default: false       // becomes true once the correct OTP is submitted
        },

        otp: {
            type: String,        // hashed 6-digit code emailed to the user
            select: false
        },

        otpExpire: {
            type: Date,           // OTP becomes invalid after this time
            select: false
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// ------------------------------------------------
// Mongoose "pre-save" hook
// Runs automatically right before a user document is saved
// Hashes the plain-text password so we never store it directly
//
// NOTE: Mongoose 9 only supports promise-based middleware —
// there is no "next" callback injected anymore. Just make the
// function async and return/await; no next() call needed.
// ------------------------------------------------
userSchema.pre("save", async function () {

    // only hash the password if it was just set/changed
    if (!this.isModified("password")) {
        return;
    }

    const salt = await bcrypt.genSalt(10);   // generate salt for hashing
    this.password = await bcrypt.hash(this.password, salt); // hash password
});

// ------------------------------------------------
// Instance method to compare a plain password
// (entered at login) with the hashed one in the DB
// ------------------------------------------------
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema, "users");

module.exports = User;
