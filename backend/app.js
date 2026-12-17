require("dotenv").config({quiet : true});
const cors = require("cors");
const express = require("express"); 
const AppError = require("./utils/AppError");
const requestLogger = require("./middleware/requestLogger");
const errorHandler = require("./middleware/errorHandler");
const authRoutes = require("./routes/authRoutes");
const complaintRoutes = require("./routes/complaintRoutes")
const requireAuth = require("./middleware/requireAuth");
const app = express(); 
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(requestLogger);
app.use(express.json());
app.use("/auth", authRoutes);
app.use("/complaints", requireAuth);
app.use("/complaints", complaintRoutes);
app.use((req, res, next) => {
    return next(new AppError("Route not found", 404));
});
app.use(errorHandler);
module.exports = app;