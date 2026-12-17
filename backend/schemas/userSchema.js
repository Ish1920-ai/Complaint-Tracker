const {z} = require ("zod");

const registerSchema = z.object ({
    name : z.string().trim().min(2, {
        error : "Name must contain at least 2 characters"
    }),
    email : z.email({
        error : "Please enter a valid email"
    }).trim().toLowerCase(),
    password : z.string().min(8, {
        error : "Password must contain at least 8 characters"
    }).max(72, {
        error : "Password must be at most 72 characters" // bcrypt ignores anything after 72 bytes
    }),
});

const loginSchema = z.object ({
    email : z.email({
        error : "Please enter a valid email"
    }).trim().toLowerCase(),
    password : z.string().min(1, {
        error : "Password is required"
    }),
});

module.exports = {
    registerSchema, loginSchema
};
