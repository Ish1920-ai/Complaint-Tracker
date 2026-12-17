const logger = require("./utils/logger");
const app = require("./app");
const PORT = process.env.PORT;
app.listen(PORT, () => {
    logger.info("Server started", {port : PORT});
});