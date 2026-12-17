const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");
function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next(new AppError("Login required", 401));
    }
    const token = authHeader.split(" ")[1];
    try {
        const payload = jwt.verify(token, process.env.JWT_TOKEN, {algorithms : ["HS256"]});
        req.user = payload;
        return next();
    } catch (err) {
        return next(new AppError("Invalid or expired token", 401));
    }
}
module.exports = requireAuth;