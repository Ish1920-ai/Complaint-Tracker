process.env.JWT_TOKEN = process.env.JWT_TOKEN || "test-secret";
process.env.ES_INDEX = "api_complaints_test"
const request = require("supertest");
const app = require("../app");
const client = require("../db/esClient");
const Complaint = require("../models/complaintModel");
let token;
beforeAll(async() => {
    await client.indices.delete({ index : process.env.ES_INDEX, ignore_unavailable : true });
    await Complaint.createIndex();
    await request(app)
        .post("/auth/register")
        .send({name : "Asha", email : "asha@example.com", password : "some-random-long-string"});
    const res = await request(app)
        .post("/auth/login")
        .send({email : "asha@example.com", password : "some-random-long-string"});
    token = res.body.data.token;
});
async function createComplaint() {
    const res = await request(app)
        .post("/complaints")
        .set("Authorization", `Bearer ${token}`)
        .send({title : "Internet issue", description : "Internet is not working"});
    return res.body.data;
}
describe("authRequired", () => {
    it("returns 401 when no token is sent", async() => {
        const res = await request(app).get("/complaints");
        expect(res.status).toBe(401);
        expect(res.body.message).toBe("Login required");
    });
    it("returns 401 for invalid token", async() => {
        const res = await request(app)
            .get("/complaints")
            .set("Authorization", "Bearer not.a.realToken");
        expect(res.status).toBe(401);
        expect(res.body.message).toBe("Invalid or expired token");
    });
});
describe("error404", () => {
    it("returns 404 when complaint not found", async() => {
        const res = await request(app)
            .get("/complaints/999")
            .set("Authorization", `Bearer ${token}`);
        expect(res.status).toBe(404);
        expect(res.body.message).toBe("Complaint not found");
    });
    it("returns 404 when the route doesn't exist", async() => {
        const res = await request(app).get("/does-not-exist/")
        expect(res.status).toBe(404);
        expect(res.body.message).toBe("Route not found");
    });
});
describe("validationError", () => {
    it("returns 400 for invalid email", async() => {
        const res = await request(app)
            .post("/auth/register")
            .send({name : "Asha", email : "ashaexample.com", password : "some-random-long-string"});
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Validation failed");
        expect(res.body.data).toHaveProperty("email");
    });
    it("returns 400 when the password is too short", async() => {
        const res = await request(app)
            .post("/auth/register")
            .send({name : "Meera", email : "meera@example.com", password : "wro"});
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Validation failed");
        expect(res.body.data).toHaveProperty("password");
    });
    it("returns 400 when the title is too short", async() => {
        const res = await request(app)
            .post("/complaints")
            .set("Authorization", `Bearer ${token}`)
            .send({title : "In", description : "Internet not working"})
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Validation failed");
        expect(res.body.data).toHaveProperty("title");
    });
    it("returns 400 when the description is too short", async() => {
        const res = await request(app)
            .post("/complaints")
            .set("Authorization", `Bearer ${token}`)
            .send({title : "Internet issue", description : "Int"})
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Validation failed");
        expect(res.body.data).toHaveProperty("description");
    });
    it("returns 400 when no field provided", async() => {
        const complaint = await createComplaint();
        const res = await request(app)
            .patch(`/complaints/${complaint.id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({});
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Validation failed");
    });
});
describe("happyPath", () => {
    it("returns 201 when new user created", async() => {
        const res = await request(app)
            .post("/auth/register")
            .send({name : "Shanaya", email : "shanaya@example.com", password : "shanaya-password"});
        expect(res.status).toBe(201);
        expect(res.body.message).toBe("User created");
        expect(res.body.data).toMatchObject({name : "Shanaya", email : "shanaya@example.com"});
        expect(res.body.data).not.toHaveProperty("passwordHash");
    });
    it("returns 200 when hash matches", async() => {
        const res = await request(app)
            .post("/auth/login")
            .send({email : "asha@example.com", password : "some-random-long-string"});
        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Login successful");
        expect(res.body.data.token).toMatch(/^eyJ/);
    });
    it("returns 201 with the right owner", async() => {
        const res = await request(app)
            .post("/complaints")
            .set("Authorization", `Bearer ${token}`)
            .send({title : "Server issue", description : "Server not working"});
        expect(res.status).toBe(201);
        expect(res.body.message).toBe("Complaint created successfully");
        expect(res.body.data).toMatchObject({userId : 1, title : "Server issue", status : "Open", description : "Server not working"});
    });
    it("GET /complaints returns 200 and a list of complaints", async() => {
        const res = await request(app)
            .get("/complaints")
            .set("Authorization", `Bearer ${token}`)
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body.data)).toBe(true);
    });
    it("returns 200 when complaint is found", async() => {
        const complaint = await createComplaint();
        const res = await request(app)
            .get(`/complaints/${complaint.id}`)
            .set("Authorization", `Bearer ${token}`);
        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Complaint found");
        expect(res.body.data.id).toBe(complaint.id);
    });
    it("returns 200 when the complaint is updated", async() => {
        const complaint = await createComplaint();
        const res = await request(app)
            .patch(`/complaints/${complaint.id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({title : "Faulty hardware"});
        expect(res.status).toBe(200);
        expect(res.body.message).toBe("Complaint updated successfully");
        expect(res.body.data.title).toBe("Faulty hardware");
    });
});
describe("search", () => {
    beforeAll(async() => {
        for (const n of ["one", "two", "three"]) {
            await request(app)
                .post("/complaints")
                .set("Authorization", `Bearer ${token}`)
                .send({ title : `Printer jam ${n}`, description : "Printer is not printing at all"});
        }
    });
    it("finds complaints by text", async() => {
        const res = await request(app)
            .get("/complaints/search?q=printer")
            .set("Authorization", `Bearer ${token}`);
        expect(res.status).toBe(200);
        expect(res.body.data.total).toBe(3);
    });
    it("paginates results", async() => {
        const res = await request(app)
            .get("/complaints/search?q=printer&size=2&page=2")
            .set("Authorization", `Bearer ${token}`);
        expect(res.status).toBe(200);
        expect(res.body.data.total).toBe(3);
        expect(res.body.data.results.length).toBe(1);
    });
    it("caps size to be 50", async() => {
        const res = await request(app)
            .get("/complaints/search?size=500")
            .set("Authorization", `Bearer ${token}`);
        expect(res.status).toBe(200);
        expect(res.body.data.size).toBe(50);
    });
    it("returns 400 for an invalid sortBy", async() => {
        const res = await request(app)
            .get("/complaints/search?sortBy=description")
            .set("Authorization", `Bearer ${token}`);
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("sortBy must be created_at or title");
    });
    it("returns 400 for an invalid order", async() => {
        const res = await request(app)
            .get("/complaints/search?order=sideways")
            .set("Authorization", `Bearer ${token}`);
        expect(res.status).toBe(400);
        expect(res.body.message).toBe("order must be asc or desc");
    });
});
afterAll(async() => {
    await client.indices.delete({ index : process.env.ES_INDEX, ignore_unavailable : true});
    await client.close();
});