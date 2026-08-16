require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");

const farmRoutes = require("./routes/farmRoutes");
const authRoutes = require("./routes/authRoutes"); // NEW: registration + Mailtrap verification
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Home
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Farm Management API is running",
        database: "agriculture",
        collection: "farms"
    });
});

// Farm routes
app.use("/api/farms", farmRoutes);

// Auth routes (register / verify / resend / login)
app.use("/api/auth", authRoutes);

// 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Error middleware
app.use(errorMiddleware);

// Start server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
            console.log(`Farm API: http://localhost:${PORT}/api/farms`);
        });

    } catch (error) {
        console.log(error.message);
    }
};

startServer();