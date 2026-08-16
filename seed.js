require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("./config/db");
const Farm = require("./models/farmModel");
const farmData = require("./data/farmData");


const seedDatabase = async () => {

    try {

        await connectDB();

        console.log(
            "Database:",
            mongoose.connection.name
        );

        console.log(
            "Collection:",
            Farm.collection.name
        );


        await Farm.deleteMany({});

        console.log("Old farm data deleted");


        const result = await Farm.insertMany(
            farmData
        );

        console.log(
            `Successfully inserted ${result.length} farms`
        );

    } catch (error) {

        console.log(
            "Error inserting dummy data:",
            error.message
        );

    } finally {

        await mongoose.connection.close();

        console.log("MongoDB connection closed");
    }
};


seedDatabase();