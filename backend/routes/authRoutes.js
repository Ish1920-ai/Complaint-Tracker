const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const {successResponse} = require("../utils/response");
const validate = require("../middleware/validate");
const {registerSchema, loginSchema} = require("../schemas/userSchema");
const router = express.Router();
const COST_FACTOR = 12;
let users = [];
let nextUserId = 1;
function publicUser(user) {
    return {
        id : user.id,
        name : user.name,
        email : user.email
    };
}
router.post("/register", validate(registerSchema), catchAsync(async(req, res, next) => {
    const {name, email, password} = req.body;
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
        return next(new AppError("Email already registered", 409));
    }
    const hashedPassword = await bcrypt.hash(password, COST_FACTOR);
    const newUser = {
        id : nextUserId++,
        name,
        email,
        passwordHash : hashedPassword
    };
    users.push(newUser);
    return successResponse(res, 201, "User created", publicUser(newUser));
}));
router.post("/login", validate(loginSchema), catchAsync(async(req, res, next) => {
    const {email, password} = req.body;
    const user = users.find(user => user.email === email);
    if (!user) {
        return next(new AppError("Invalid email or password", 401));
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordCorrect) {
        return next(new AppError("Invalid email or password", 401));
    }
    const token = jwt.sign(
        {
            id : user.id,
            email : user.email
        },
        process.env.JWT_TOKEN,
        {
            expiresIn : "1 hour"
        }
    );
    return successResponse(res, 200, "Login successful", {user : publicUser(user), token});
}));
module.exports = router;