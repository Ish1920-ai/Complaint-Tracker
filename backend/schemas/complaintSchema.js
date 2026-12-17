const {z} = require ("zod");
const createComplaintSchema = z.object ({
    title : z.string().min(5, {
        error : "Title must contain at least 5 characters"
    }),
    description : z.string().min(10, {
        error : "Description must contain at least 10 characters"
    }),
});
const updateComplaintSchema = z.object ({
    title : z.string().min(5),
    description : z.string().min(10),
    category : z.enum(["Card", "Payment", "Refund", "Billing"]),
    amount : z.number().positive(),
}).partial().refine(
    (data) => Object.keys(data).length > 0,
    {error : "At least one field must be provided"}
);
module.exports = {
    createComplaintSchema, updateComplaintSchema
};