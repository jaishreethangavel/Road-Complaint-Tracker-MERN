// Purpose: automated tests for the API workflows (create, list, filter, update, delete, errors).
  // Run with: npm test
  // How it works: mongodb-memory-server starts a temporary MongoDB in memory,
  // so tests never touch your real database.

  const request = require("supertest");
  const mongoose = require("mongoose");
  const { MongoMemoryServer } = require("mongodb-memory-server");
  const app = require("../src/app");
  const { Complaint } = require("../src/models/Complaint");

  const ADMIN_KEY = "test-admin-key";
  let memoryServer;

  // A valid complaint we can reuse and tweak in each test.
  function makeComplaintBody(overrides = {}) {
    return {
      title: "Big pothole near bus stand",
      description: "A deep pothole is damaging vehicles on the main road.",
      category: "pothole",
      location: { lat: 10.5906, lng: 77.2482 },
      reporterName: "Asha",
      ...overrides,
    };
  }

  beforeAll(async () => {
    process.env.ADMIN_KEY = ADMIN_KEY;
    memoryServer = await MongoMemoryServer.create();
    await mongoose.connect(memoryServer.getUri());
  });

  afterEach(async () => {
    await Complaint.deleteMany({}); // start every test with an empty collection
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await memoryServer.stop();
  });

  describe("POST /api/complaints", () => {
    test("creates a complaint with default status 'open'", async () => {
      const res = await request(app).post("/api/complaints").send(makeComplaintBody());

      expect(res.status).toBe(201);
      expect(res.body.status).toBe("open");
      expect(res.body.title).toBe("Big pothole near bus stand");
      expect(await Complaint.countDocuments()).toBe(1);
    });

    test("ignores a 'status' sent by the user", async () => {
      const res = await request(app)
        .post("/api/complaints")
        .send(makeComplaintBody({ status: "resolved" }));

      expect(res.status).toBe(201);
      expect(res.body.status).toBe("open");
    });

    test("uses 'Anonymous' when the reporter name is blank", async () => {
      const res = await request(app)
        .post("/api/complaints")
        .send(makeComplaintBody({ reporterName: "   " }));

      expect(res.status).toBe(201);
      expect(res.body.reporterName).toBe("Anonymous");
    });

    test("rejects a short title with 400", async () => {
      const res = await request(app).post("/api/complaints").send(makeComplaintBody({ title: "Hi" }));

      expect(res.status).toBe(400);
      expect(res.body.errors).toContain("Title must be at least 5 characters");
      expect(await Complaint.countDocuments()).toBe(0);
    });

    test("rejects a missing or invalid location with 400", async () => {
      const res = await request(app)
        .post("/api/complaints")
        .send(makeComplaintBody({ location: { lat: 200, lng: "abc" } }));

      expect(res.status).toBe(400);
      expect(res.body.errors.length).toBe(2);
    });

    test("rejects an unknown category with 400", async () => {
      const res = await request(app)
        .post("/api/complaints")
        .send(makeComplaintBody({ category: "banana" }));

      expect(res.status).toBe(400);
    });

    test("rejects broken JSON with 400", async () => {
      const res = await request(app)
        .post("/api/complaints")
        .set("Content-Type", "application/json")
        .send('{"title": ');

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/not valid JSON/);
    });
  });

  describe("GET /api/complaints", () => {
    test("returns complaints newest first", async () => {
      await Complaint.create(makeComplaintBody({ title: "First complaint here" }));
      await Complaint.create(makeComplaintBody({ title: "Second complaint here" }));

      const res = await request(app).get("/api/complaints");

      expect(res.status).toBe(200);
      expect(res.body.map((c) => c.title)).toEqual([
        "Second complaint here",
        "First complaint here",
      ]);
    });

    test("filters by status and category", async () => {
      await Complaint.create(makeComplaintBody({ title: "Open pothole one" }));
      await Complaint.create(makeComplaintBody({ title: "Resolved light one", category: "streetlight", status: "resolved" }));

      const byStatus = await request(app).get("/api/complaints?status=resolved");
      expect(byStatus.body).toHaveLength(1);
      expect(byStatus.body[0].title).toBe("Resolved light one");

      const byCategory = await request(app).get("/api/complaints?category=pothole");
      expect(byCategory.body).toHaveLength(1);
      expect(byCategory.body[0].title).toBe("Open pothole one");
    });
  });

  describe("PATCH /api/complaints/:id/status", () => {
    test("rejects a request without the admin key (401)", async () => {
      const saved = await Complaint.create(makeComplaintBody());

      const res = await request(app).patch(`/api/complaints/${saved._id}/status`).send({ status: "resolved" });

      expect(res.status).toBe(401);
    });

    test("updates the status with the admin key", async () => {
      const saved = await Complaint.create(makeComplaintBody());

      const res = await request(app)
        .patch(`/api/complaints/${saved._id}/status`)
        .set("x-admin-key", ADMIN_KEY)
        .send({ status: "in-progress" });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe("in-progress");
      const fromDb = await Complaint.findById(saved._id);
      expect(fromDb.status).toBe("in-progress");
    });

    test("rejects an invalid status with 400", async () => {
      const saved = await Complaint.create(makeComplaintBody());

      const res = await request(app)
        .patch(`/api/complaints/${saved._id}/status`)
        .set("x-admin-key", ADMIN_KEY)
        .send({ status: "done" });

      expect(res.status).toBe(400);
    });

    test("returns 400 for a malformed id and 404 for an unknown id", async () => {
      const badId = await request(app)
        .patch("/api/complaints/not-an-id/status")
        .set("x-admin-key", ADMIN_KEY)
        .send({ status: "resolved" });
      expect(badId.status).toBe(400);

      const unknownId = await request(app)
        .patch(`/api/complaints/${new mongoose.Types.ObjectId()}/status`)
        .set("x-admin-key", ADMIN_KEY)
        .send({ status: "resolved" });
      expect(unknownId.status).toBe(404);
    });
  });

  describe("DELETE /api/complaints/:id", () => {
    test("needs the admin key, then deletes the complaint", async () => {
      const saved = await Complaint.create(makeComplaintBody());

      const noKey = await request(app).delete(`/api/complaints/${saved._id}`);
      expect(noKey.status).toBe(401);
      expect(await Complaint.countDocuments()).toBe(1);

      const withKey = await request(app).delete(`/api/complaints/${saved._id}`).set("x-admin-key", ADMIN_KEY);
      expect(withKey.status).toBe(200);
      expect(await Complaint.countDocuments()).toBe(0);
    });
  });

  describe("Unknown routes", () => {
    test("return 404 JSON", async () => {
      const res = await request(app).get("/api/nothing-here");
      expect(res.status).toBe(404);
    });
  });

  // NEW: search feature tests
  describe("GET /api/complaints search", () => {
    let complaintA, complaintB, complaintC, complaintD;

    beforeEach(async () => {
      await Complaint.deleteMany({});
      complaintA = await Complaint.create({
        title: "Water problem",
        description: "Rain water issue",
        category: "pothole",
        location: { lat: 10, lng: 20 },
        reporterName: "User",
      });
      complaintB = await Complaint.create({
        title: "Fire hazard",
        description: "Broken pipe causing fire",
        category: "road-damage",
        location: { lat: 30, lng: 40 },
        reporterName: "User",
      });
      complaintC = await Complaint.create({
        title: "Water issue",
        description: "Leak in pipe",
        category: "drainage",
        location: { lat: 50, lng: 50 },
        reporterName: "User",
      });
      complaintD = await Complaint.create({
        title: "Open issue",
        description: "Closed case",
        category: "other",
        location: { lat: 60, lng: 60 },
        reporterName: "User",
      });
    });

    test("search matches the title", async () => {
      const res = await request(app).get("/api/complaints?search=water");
      expect(res.status).toBe(200);
      const titles = res.body.map((c) => c.title);
      expect(titles).toContain("Water problem");
      expect(titles).toContain("Water issue");
      expect(titles).not.toContain("Fire hazard");
      expect(titles).not.toContain("Open issue");
    });

    test("search matches the description", async () => {
      const res = await request(app).get("/api/complaints?search=broken pipe");
      expect(res.status).toBe(200);
      expect(res.body.map((c) => c.title)).toContain("Fire hazard");
    });

    test("search is case-insensitive", async () => {
      const res = await request(app).get("/api/complaints?search=WATER");
      expect(res.status).toBe(200);
      expect(res.body.map((c) => c.title)).toContain("Water problem");
      expect(res.body.map((c) => c.title)).toContain("Water issue");
    });

    test("search combined with the status filter", async () => {
      await Complaint.create({
        title: "Resolved issue",
        description: "All good description",
        category: "other",
        status: "resolved",
        location: { lat: 70, lng: 70 },
        reporterName: "User",
      });

      const res = await request(app)
        .get("/api/complaints")
        .query({ search: "issue", status: "resolved" });
      expect(res.status).toBe(200);
      expect(res.body.map((c) => c.title)).toContain("Resolved issue");
      expect(res.body.map((c) => c.status)).toEqual(["resolved"]);
    });

    test("special characters like ( and [ return 200 and do not crash", async () => {
      const res1 = await request(app).get("/api/complaints?search=(");
      expect(res1.status).toBe(200);
      expect(res1.body.map((c) => c.title)).toHaveLength(0);

      const res2 = await request(app).get("/api/complaints?search=[");
      expect(res2.status).toBe(200);
      expect(res2.body.map((c) => c.title)).toHaveLength(0);
    });

    test("repeated ?search=a&search=b returns 200 with the full list", async () => {
      const res = await request(app).get("/api/complaints?search=a&search=b");
      expect(res.status).toBe(200);
      expect(res.body.map((c) => c.title)).toHaveLength(4);
    });

    test("empty or spaces-only search returns the full list", async () => {
      const res1 = await request(app).get("/api/complaints?search=");
      const res2 = await request(app).get("/api/complaints?search=   ");
      expect(res1.status).toBe(200);
      expect(res2.status).toBe(200);
      expect(res1.body.map((c) => c.title)).toHaveLength(4);
      expect(res2.body.map((c) => c.title)).toHaveLength(4);
    });
  });