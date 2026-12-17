const winston = require("winston");
const logger = winston.createLogger({
    level : process.env.NODE_ENV === "production" ? "info" : "debug",
    format : winston.format.combine(
        winston.format.errors({stack : true}),
        winston.format.timestamp(),
        winston.format.json()
    ),
    defaultMeta : {service : "complaints"},
    transports : [new winston.transports.Console()],
    silent : process.env.NODE_ENV === "test"
});
module.exports = logger;