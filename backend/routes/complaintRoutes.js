const express = require("express");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const {successResponse} = require("../utils/response");
const validate = require("../middleware/validate");
const {createComplaintSchema, updateComplaintSchema} = require("../schemas/complaintSchema");
const Complaint = require("../models/complaintModel");
const router = express.Router();
router.post("/", validate(createComplaintSchema), catchAsync(async(req, res, next) => {
    const newComplaint = await Complaint.create({
        title : req.body.title,
        description : req.body.description,
        category : req.body.category,
        amount : req.body.amount,
        transactions : [],          // a new complaint starts with no transactions
        status : "Open",
        userId : req.user.id
    });
    return successResponse(res, 201, "Complaint created successfully", newComplaint);
}));
router.get("/", catchAsync(async(req, res) => {
    const complaints = await Complaint.findAll();
    return successResponse(res, 200, "Complaint found", complaints);
}));
router.get("/search", catchAsync(async(req, res, next) => {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const size = Math.min(Math.max(Number(req.query.size) || 10, 1), 50);
    const sortBy = req.query.sortBy || "created_at";
    const order = req.query.order || "desc";
    if (!["created_at", "title"].includes(sortBy)) {
        return next(new AppError("sortBy must be created_at or title", 400));
    }
    if (!["asc", "desc"].includes(order)) {
        return next(new AppError("order must be asc or desc", 400));
    }
    if (page * size > 10000) {
        return next(new AppError("Page too deep", 400));
    }
    const data = await Complaint.search({
        q : req.query.q,
        status : req.query.status,
        from : req.query.from,
        to : req.query.to,
        sortBy, order, page, size
    });
    return successResponse(res, 200, "Complaints found", data);
}));
router.get("/:id", catchAsync(async(req, res, next) => {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
        return next(new AppError("Complaint not found", 404));
    }
    return successResponse(res, 200, "Complaint found", complaint);
}));
router.put("/:id", catchAsync(async(req, res, next) => {
    const {title, description, status} = req.body;
    if (!title || !description || !status) {
        return next(new AppError("All fields required", 400));
    }
    const updated = await Complaint.update(req.params.id, {title, description, status});
    if (!updated) {
        return next(new AppError("Complaint not found", 404));
    }
    return successResponse(res, 200, "Complaint updated successfully", updated);
}));
router.patch("/:id", validate(updateComplaintSchema), catchAsync(async(req, res, next) => {
    const updated = await Complaint.update(req.params.id, req.body);
    if (!updated) {
        return next(new AppError("Complaint not found", 404));
    }
    return successResponse(res, 200, "Complaint updated successfully", updated);
}));
router.delete("/:id", catchAsync(async(req, res, next) => {
    const deleted = await Complaint.remove(req.params.id);
    if (!deleted) {
        return next(new AppError("Complaint not found", 404));
    }
    return successResponse(res, 200, "Deleted", deleted);
}));
module.exports = router;