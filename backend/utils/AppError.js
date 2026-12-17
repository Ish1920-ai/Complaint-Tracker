class AppError extends Error {
    constructor (message, statusCode, details) {
        super(message);
        this.statusCode = statusCode;
        this.details = details || null;
        this.isOperational = true;
    }
}
module.exports = AppError;