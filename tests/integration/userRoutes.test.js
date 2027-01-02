import request from "supertest";
import bcrypt from "bcrypt";

import {
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";

import app from "../../app.js";
import sequelize from "../../config/database.js";
import { closeSessionPool } from "../../config/session.js";
import User from "../../models/user.js";

describe("User Authentication Integration Tests", () => {
  let agent;

  beforeAll(async () => {
    // Safety check: never reset a development or production database.
    if (
      process.env.NODE_ENV !== "test" ||
      !process.env.DB_NAME?.endsWith("_test")
    ) {
      throw new Error("Refusing to reset a non-test database!");
    }

    await sequelize.authenticate();
    await sequelize.sync({ force: true });
  });

  beforeEach(async () => {
    await User.destroy({ where: {} });

    // A new agent gives each test a fresh cookie/session.
    agent = request.agent(app);
  });

  afterAll(async () => {
    await closeSessionPool();
    await sequelize.close();
  });

  // --------------------------------
  // REGISTRATION
  // --------------------------------

  describe("GET /register", () => {
    test("should display registration page", async () => {
      const response = await agent.get("/register").expect(200);

      expect(response.text).toContain("register");
    });
  });

  describe("POST /register", () => {
    test("should register a new user successfully", async () => {
      const response = await agent
        .post("/register")
        .type("form")
        .send({
          name: "Raj Kumar",
          email: "raj@example.com",
          password: "password123",
        })
        .expect(302);

      expect(response.headers.location).toBe("/login");

      const user = await User.unscoped().findOne({
        where: { email: "raj@example.com" },
      });

      expect(user).not.toBeNull();
      expect(user.name).toBe("Raj Kumar");
      expect(user.password).not.toBe("password123");
    });

    test("should reject duplicate email registration", async () => {
      await agent.post("/register").type("form").send({
        name: "Raj Kumar",
        email: "raj@example.com",
        password: "password123",
      });

      const response = await agent
        .post("/register")
        .type("form")
        .send({
          name: "Another User",
          email: "raj@example.com",
          password: "password123",
        })
        .expect(400);

      expect(response.text).toContain("User already exists");
    });

    test("should reject registration with invalid email", async () => {
      const response = await agent
        .post("/register")
        .type("form")
        .send({
          name: "Raj Kumar",
          email: "invalid-email",
          password: "password123",
        })
        .expect(422);

      expect(response.text).toContain("Please enter a valid email");
    });

    test("should reject registration with short password", async () => {
      const response = await agent
        .post("/register")
        .type("form")
        .send({
          name: "Raj Kumar",
          email: "raj@example.com",
          password: "123",
        })
        .expect(422);

      expect(response.text).toContain(
        "Password must be at least 8 characters long",
      );
    });

    test("should reject registration without name", async () => {
      const response = await agent
        .post("/register")
        .type("form")
        .send({
          name: "",
          email: "raj@example.com",
          password: "password123",
        })
        .expect(422);

      expect(response.text).toContain("Name is required");
    });
  });

  // --------------------------------
  // LOGIN
  // --------------------------------

  describe("GET /login", () => {
    test("should display login page", async () => {
      const response = await agent.get("/login").expect(200);

      expect(response.text).toContain("login");
    });
  });

  describe("POST /login", () => {
    beforeEach(async () => {
      await User.create({
        name: "Raj Kumar",
        email: "raj@example.com",
        password: await bcrypt.hash("password123", 12),
      }).catch(async () => {
        // Create a properly hashed password using the real service.
        const bcrypt = await import("bcrypt");

        await User.create({
          name: "Raj Kumar",
          email: "raj@example.com",
          password: await bcrypt.hash("password123", 12),
        });
      });
    });

    test("should login with valid credentials", async () => {
      const response = await agent
        .post("/login")
        .type("form")
        .send({
          email: "raj@example.com",
          password: "password123",
        })
        .expect(302);

      expect(response.headers.location).toBe("/dashboard");

      // Verify that the authenticated session works.
      await agent.get("/dashboard").expect(200);
    });

    test("should reject incorrect password", async () => {
      const response = await agent
        .post("/login")
        .type("form")
        .send({
          email: "raj@example.com",
          password: "wrongpassword",
        })
        .expect(401);

      expect(response.text).toContain("Invalid email or password");
    });

    test("should reject unknown email", async () => {
      const response = await agent
        .post("/login")
        .type("form")
        .send({
          email: "unknown@example.com",
          password: "password123",
        })
        .expect(401);

      expect(response.text).toContain("Invalid email or password");
    });
  });

  // --------------------------------
  // DASHBOARD
  // --------------------------------

  describe("GET /dashboard", () => {
    test("should redirect unauthenticated user to login", async () => {
      await agent.get("/dashboard").expect(302).expect("Location", "/login");
    });

    test("should allow authenticated user to access dashboard", async () => {
      const bcrypt = await import("bcrypt");

      const user = await User.create({
        name: "Raj Kumar",
        email: "raj@example.com",
        password: await bcrypt.hash("password123", 12),
      });

      await agent
        .post("/login")
        .type("form")
        .send({
          email: user.email,
          password: "password123",
        })
        .expect(302);

      await agent.get("/dashboard").expect(200);
    });
  });

  // --------------------------------
  // LOGOUT
  // --------------------------------

  describe("POST /logout", () => {
    test("should logout authenticated user", async () => {
      const bcrypt = await import("bcrypt");

      await User.create({
        name: "Raj Kumar",
        email: "raj@example.com",
        password: await bcrypt.hash("password123", 12),
      });

      await agent
        .post("/login")
        .type("form")
        .send({
          email: "raj@example.com",
          password: "password123",
        })
        .expect(302);

      await agent.post("/logout").expect(302).expect("Location", "/login");

      // Session should no longer authorize dashboard access.
      await agent.get("/dashboard").expect(302).expect("Location", "/login");
    });

    test("should prevent unauthenticated user from logging out", async () => {
      await agent.post("/logout").expect(302).expect("Location", "/login");
    });
  });
});
