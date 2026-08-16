// ================================================
// authController.js
// Handles: register  -> send 6-digit OTP by email (Mailtrap)
//          verifyOtp -> confirm the emailed OTP
//          resendOtp -> send a new OTP
//          login     -> only allowed once isVerified = true
// ================================================

const crypto = require("crypto");        // built-in Node module, used to hash the OTP before storing it
const jwt = require("jsonwebtoken");      // used to issue a login token after verification
const User = require("../models/userModel");
const sendEmail = require("../utils/sendEmail");


// ------------------------------------------------
// helper: generate a 6-digit numeric OTP + its hashed version
// We store the HASH in the DB and email the RAW otp.
// This way, even if the DB leaks, the raw OTPs can't be reused.
// ------------------------------------------------
const generateOtp = () => {
    // random number between 100000 and 999999 (always 6 digits)
    const rawOtp = crypto.randomInt(100000, 999999).toString();

    const hashedOtp = crypto
        .createHash("sha256")
        .update(rawOtp)
        .digest("hex"); // hashed version stored in DB

    return { rawOtp, hashedOtp };
};


// ================================
// REGISTER USER  ->  POST /api/auth/register
// ================================
const registerUser = async (req, res, next) => {
    try {

        const { name, email, password } = req.body;

        // basic validation
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        // check if user already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists with this email"
            });
        }

        // generate the OTP for this new user
        const { rawOtp, hashedOtp } = generateOtp();

        // create the user record (password gets hashed automatically by the pre-save hook)
        const user = await User.create({
            name,
            email,
            password,
            otp: hashedOtp,
            otpExpire: Date.now() + 10 * 60 * 1000 // OTP valid for 10 minutes
        });

        // simple HTML email body containing the raw OTP
        const html = `
            <h2>Welcome to Farm Management, ${name}!</h2>
            <p>Your verification code is:</p>
            <h1 style="letter-spacing: 4px;">${rawOtp}</h1>
            <p>This code will expire in 10 minutes.</p>
        `;

        // actually send the email through Mailtrap
        await sendEmail({
            to: user.email,
            subject: "Your verification code - Farm Management",
            html
        });

        res.status(201).json({
            success: true,
            message: "Registered successfully. Check your Mailtrap inbox for the OTP.",
            data: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        next(error);
    }
};


// ================================
// VERIFY OTP  ->  POST /api/auth/verify-otp
// body: { email, otp }
// ================================
const verifyOtp = async (req, res, next) => {
    try {

        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        // hash the incoming raw OTP the same way we did at registration
        // so we can compare it against what's stored in the DB
        const hashedOtp = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        // find a matching user whose OTP hasn't expired yet
        const user = await User.findOne({
            email,
            otp: hashedOtp,
            otpExpire: { $gt: Date.now() }
        }).select("+otp +otpExpire");

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "OTP is invalid or has expired"
            });
        }

        // mark the user as verified and clear the OTP fields
        user.isVerified = true;
        user.otp = undefined;
        user.otpExpire = undefined;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Email verified successfully. You can now log in."
        });

    } catch (error) {
        next(error);
    }
};


// ================================
// RESEND OTP  ->  POST /api/auth/resend-otp
// body: { email }
// ================================
const resendOtp = async (req, res, next) => {
    try {

        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "No account found with this email"
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                success: false,
                message: "This email is already verified"
            });
        }

        // generate a brand new OTP (old one is invalidated)
        const { rawOtp, hashedOtp } = generateOtp();

        user.otp = hashedOtp;
        user.otpExpire = Date.now() + 10 * 60 * 1000;

        await user.save();

        await sendEmail({
            to: user.email,
            subject: "Your verification code - Farm Management",
            html: `<h1 style="letter-spacing: 4px;">${rawOtp}</h1><p>This code will expire in 10 minutes.</p>`
        });

        res.status(200).json({
            success: true,
            message: "New OTP sent. Check your Mailtrap inbox."
        });

    } catch (error) {
        next(error);
    }
};


// ================================
// LOGIN  ->  POST /api/auth/login
// (blocked until isVerified = true)
// ================================
const loginUser = async (req, res, next) => {
    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // explicitly include password since schema hides it by default
        const user = await User.findOne({ email }).select("+password");

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // block login for unverified accounts
        if (!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email before logging in"
            });
        }

        // issue a JWT for the now-authenticated user
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            data: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    registerUser,
    verifyOtp,
    resendOtp,
    loginUser
};
