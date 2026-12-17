const logger = require("../utils/logger");
function requestLogger(req, res, next) {
    const start = Date.now();
    res.on("finish", () => {
        logger.info("Request completed", {
            method : req.method,
            path : req.originalUrl,
            statusCode : res.statusCode,
            durationMs : Date.now() - start
        });
    });
    return next();
}
module.exports = requestLogger;