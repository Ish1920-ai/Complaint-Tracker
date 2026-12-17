const AppError = require("../utils/AppError");
function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const issues = result.error.issues;
            const fieldErrors = {};
            issues.forEach((issue) => {
                const field = issue.path[0] || "_form";
                if (!fieldErrors[field]) {
                    fieldErrors[field] = [];
                }
                fieldErrors[field].push(issue.message);
            });
            return next(new AppError("Validation failed", 400, fieldErrors));
        }
        req.body = result.data;
        return next();
    }
}
module.exports = validate;