// ================================================
// authRoutes.js
// Maps auth-related URLs to their controller functions
// ================================================

const express = require("express");

const {
    registerUser,
    verifyOtp,
    resendOtp,
    loginUser
} = require("../controllers/authController");

const router = express.Router();

// REGISTER -> creates user + emails a 6-digit OTP via Mailtrap
router.post("/register", registerUser);

// VERIFY -> body: { email, otp }
router.post("/verify-otp", verifyOtp);

// RESEND -> body: { email } — sends a fresh OTP if the old one expired
router.post("/resend-otp", resendOtp);

// LOGIN -> only works once the account is verified
router.post("/login", loginUser);

module.exports = router;
