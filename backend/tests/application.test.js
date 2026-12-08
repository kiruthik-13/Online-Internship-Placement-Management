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
  for (const key of Object.keys(collections)) await collections[key].deleteMany({});
});

async function register(name, email, role) {
  const res = await request(app).post("/api/auth/register").send({ name, email, password: "secret123", role });
  return res.body.token;
}

describe("Jobs + Applications flow", () => {
  it("recruiter posts job, student applies, recruiter updates status", async () => {
    const recruiterToken = await register("Rec", "rec@test.com", "recruiter");
    const studentToken = await register("Stu", "stu@test.com", "student");

    const jobRes = await request(app)
      .post("/api/jobs")
      .set("Authorization", `Bearer ${recruiterToken}`)
      .send({ companyName: "Acme", title: "Intern", description: "Do work", type: "internship", deadline: "2027-01-01" });
    expect(jobRes.status).toBe(201);
    const jobId = jobRes.body.job._id;

    const applyRes = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ jobId, coverNote: "Hi" });
    expect(applyRes.status).toBe(201);
    const appId = applyRes.body.application._id;

    const dup = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ jobId });
    expect(dup.status).toBe(409);

    const list = await request(app)
      .get(`/api/applications/job/${jobId}`)
      .set("Authorization", `Bearer ${recruiterToken}`);
    expect(list.status).toBe(200);
    expect(list.body.applications.length).toBe(1);

    const upd = await request(app)
      .patch(`/api/applications/${appId}/status`)
      .set("Authorization", `Bearer ${recruiterToken}`)
      .send({ status: "Shortlisted" });
    expect(upd.status).toBe(200);
    expect(upd.body.application.status).toBe("Shortlisted");
  });
});
