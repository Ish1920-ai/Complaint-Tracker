function successResponse (res, code, message, data) {
    return res.status(code).json({
        res : "success",
        code, 
        message,
        data
    });
}
function errorResponse (res, code, message, data = null) {
    return res.status(code).json({
        res : "error",
        code,
        message,
        data
    });
}
module.exports = {
    successResponse,
    errorResponse
};