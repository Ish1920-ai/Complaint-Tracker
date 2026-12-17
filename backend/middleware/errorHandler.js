const {errorResponse} = require("../utils/response");
const AppError = require("../utils/AppError");
const logger = require("../utils/logger");
function errorHandler (err, req, res, next) {
    if (err instanceof AppError) {
        return errorResponse(res, err.statusCode, err.message, err.details);
    }
    if (err.type === "entity.parse.failed") {
        return errorResponse(res, 400, "Invalid json body");
    }
    logger.error("Unexpected error", {
        error : err.message, 
        stack : err.stack,
        method : req.method, 
        path : req.path
    });
    return errorResponse(res, 500, "Something went wrong");
}
module.exports = errorHandler;