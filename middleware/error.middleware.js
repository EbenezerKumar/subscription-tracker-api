const errorMiddleware = (err, req, res, next) => {
    try {
        const error = {...err};

        error.message = err.message;

        // Mongoose bad ObjectId
        if(err.errorName === "CastError") {
            const message = `Resource not found. Invalid: ${err.path}`;
            error.message = message;
            error.statusCode = 404;
        }
        
        // Mongoose duplicate key error
        if(err.code === 11000) {
            const message = `Duplicate field value entered for ${Object.keys(err.keyValue)} field, please use another value`;
            error.message = message;
            error.statusCode = 400;
        }

        // Mongoose validation error
        if(err.name === "ValidationError") {
            const message = Object.values(err.errors).map(value => value.message).join(", ");
            error.message = message;
            error.statusCode = 400;
        }

        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });

        console.log(err);
            
    } catch (error) {
        next(error);
    }

}

export default errorMiddleware;
