import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { closeDatabase, db, initializeDatabase } from "../src/config/database";

const app = createApp();

beforeEach(async () => {
  initializeDatabase();
  db.exec("DELETE FROM analysis_results");
  db.exec("DELETE FROM quote_requests");
  db.prepare(
    `
      INSERT INTO quote_requests (id, customer, project, estimated_value, status)
      VALUES (?, ?, ?, ?, ?)
    `
  ).run("QTEST1", "Test Customer", "Test Project", 5000, "New");
});

afterAll(async () => {
  closeDatabase();
});

describe("Quote API", () => {
  it("creates a quote with valid data", async () => {
    const response = await request(app).post("/quotes").send({
      customer: "Acme",
      project: "Plant upgrade",
      estimated_value: 25000
    });

    expect(response.status).toBe(201);
    expect(response.body.data.customer).toBe("Acme");
    expect(response.body.data.status).toBe("New");
  });

  it("rejects missing customer", async () => {
    const response = await request(app).post("/quotes").send({
      project: "Plant upgrade",
      estimated_value: 25000
    });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Invalid request body");
  });

  it("rejects negative estimated value", async () => {
    const response = await request(app).post("/quotes").send({
      customer: "Acme",
      project: "Plant upgrade",
      estimated_value: -1
    });

    expect(response.status).toBe(400);
  });

  it("returns 404 for missing quotes", async () => {
    const response = await request(app).get("/quotes/NOPE");
    expect(response.status).toBe(404);
  });

  it("updates status when allowed", async () => {
    const response = await request(app).patch("/quotes/QTEST1/status").send({
      status: "In Review"
    });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("In Review");
  });

  it("rejects invalid status", async () => {
    const response = await request(app).patch("/quotes/QTEST1/status").send({
      status: "Cancelled"
    });

    expect(response.status).toBe(400);
  });
});
