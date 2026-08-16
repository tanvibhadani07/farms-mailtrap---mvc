const mongoose = require("mongoose");
const Farm = require("../models/farmModel");


// ================================
// GET ALL FARMS
// ================================

const getAllFarms = async (req, res, next) => {
    try {

        const data = await Farm.find();

        res.status(200).json({
            success: true,
            message: "Farms data",
            count: data.length,
            data: data
        });

    } catch (error) {
        next(error);
    }
};


// ================================
// GET FARM BY ID
// ================================

const getFarmById = async (req, res, next) => {
    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid farm ID"
            });
        }

        const data = await Farm.findById(id);

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Farm not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Farm found successfully",
            data: data
        });

    } catch (error) {
        next(error);
    }
};


// ================================
// ADD FARM
// ================================

const createFarm = async (req, res, next) => {
    try {

        const {
            farmname,
            location,
            area,
            areaUnit,
            soilType,
            irrigationType,
            latitude,
            longitude
        } = req.body;

        const data = await Farm.create({
            farmname,
            location,
            area,
            areaUnit,
            soilType,
            irrigationType,
            latitude,
            longitude
        });

        res.status(201).json({
            success: true,
            message: "Farm data registered successfully",
            data: data
        });

    } catch (error) {
        next(error);
    }
};


// ================================
// UPDATE FARM
// ================================

const updateFarm = async (req, res, next) => {
    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid farm ID"
            });
        }

        const {
            farmname,
            location,
            area,
            areaUnit,
            soilType,
            irrigationType,
            latitude,
            longitude
        } = req.body;

        const data = await Farm.findByIdAndUpdate(
            id,
            {
                farmname,
                location,
                area,
                areaUnit,
                soilType,
                irrigationType,
                latitude,
                longitude
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Farm not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Farm data updated successfully",
            data: data
        });

    } catch (error) {
        next(error);
    }
};


// ================================
// DELETE FARM
// ================================

const deleteFarm = async (req, res, next) => {
    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid farm ID"
            });
        }

        const data = await Farm.findByIdAndDelete(id);

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Farm not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Farm deleted successfully",
            data: data
        });

    } catch (error) {
        next(error);
    }
};


// ================================
// EXPORT
// ================================

module.exports = {
    getAllFarms,
    getFarmById,
    createFarm,
    updateFarm,
    deleteFarm
};