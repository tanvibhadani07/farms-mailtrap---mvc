const express = require("express");

const {
    getAllFarms,
    getFarmById,
    createFarm,
    updateFarm,
    deleteFarm
} = require("../controllers/farmController");

const router = express.Router();

// GET ALL
router.get("/", getAllFarms);

// GET BY ID
router.get("/:id", getFarmById);

// REGISTER / CREATE
router.post("/register", createFarm);

// UPDATE
router.put("/update/:id", updateFarm);

// DELETE
router.delete("/delete/:id", deleteFarm);

module.exports = router;