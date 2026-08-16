const mongoose = require("mongoose");

const farmSchema = new mongoose.Schema(
    {
        farmname: {
            type: String,
            required: true,
            trim: true
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        area: {
            type: Number,
            required: true
        },

        areaUnit: {
            type: String,
            required: true,
            trim: true
        },

        soilType: {
            type: String,
            required: true,
            trim: true
        },

        irrigationType: {
            type: String,
            required: true,
            trim: true
        },

        latitude: {
            type: String,
            default: ""
        },

        longitude: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

const Farm = mongoose.model(
    "Farm",
    farmSchema,
    "farms"
);

module.exports = Farm;