const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let app;
let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
  process.env.JWT_SECRET = "testsecret";
  process.env.JWT_EXPIRES_IN = "1h";
  process.env.CLIENT_URL = "http://localhost:5173";
  app = require("../app");
  await mongoose.connect(process.env.MONGO_URI);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

describe("Auth + RBAC", () => {
  it("registers, logs in, and blocks role access", async () => {
    const reg = await request(app).post("/api/auth/register").send({
      name: "Student One",
      email: "student1@test.com",
      password: "secret123",
      role: "student",
    });
    expect(reg.status).toBe(201);
    expect(reg.body.token).toBeTruthy();

    const login = await request(app).post("/api/auth/login").send({
      email: "student1@test.com",
      password: "secret123",
    });
    expect(login.status).toBe(200);
    const token = login.body.token;

    const me = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.role).toBe("student");

    // student cannot access recruiter-only route
    const forbidden = await request(app).get("/api/jobs/mine").set("Authorization", `Bearer ${token}`);
    expect(forbidden.status).toBe(403);
  });

  it("rejects duplicate email and wrong password", async () => {
    await request(app).post("/api/auth/register").send({ name: "A", email: "dup@test.com", password: "secret123", role: "student" });
    const dup = await request(app).post("/api/auth/register").send({ name: "B", email: "dup@test.com", password: "secret123", role: "student" });
    expect(dup.status).toBe(409);
    const bad = await request(app).post("/api/auth/login").send({ email: "dup@test.com", password: "wrongpass" });
    expect(bad.status).toBe(401);
  });
});
