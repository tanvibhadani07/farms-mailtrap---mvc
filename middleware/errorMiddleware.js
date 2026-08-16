const errorMiddleware = (err, req, res, next) => {

    console.log(err);

    if (err.name === "ValidationError") {

        return res.status(400).json({
            success: false,
            message: "Validation error",
            error: Object.values(err.errors).map(
                item => item.message
            )
        });
    }

    res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
}; 

module.exports = errorMiddleware;