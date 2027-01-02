import {
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";

import sequelize from "../../config/database.js";
import User from "../../models/user.js";

import { registerUser, authenticateUser } from "../../services/userService.js";

describe("User Service Tests", () => {
  beforeAll(async () => {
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
    await User.destroy({
      where: {},
      force: true,
    });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  // -------------------------
  // REGISTRATION TESTS
  // -------------------------

  describe("registerUser", () => {
    test("should register a user successfully", async () => {
      const userData = {
        name: "Raj Kumar",
        email: "raj@example.com",
        password: "password123",
      };

      const user = await registerUser(userData);

      expect(user).toBeDefined();
      expect(user.name).toBe("Raj Kumar");
      expect(user.email).toBe("raj@example.com");
    });

    test("should hash the password before saving", async () => {
      const userData = {
        name: "Raj Kumar",
        email: "raj@example.com",
        password: "password123",
      };

      await registerUser(userData);

      const user = await User.unscoped().findOne({
        where: { email: "raj@example.com" },
      });

      expect(user.password).not.toBe("password123");
      expect(user.password).toMatch(/^\$2[aby]\$/);
    });

    test("should reject duplicate email registration", async () => {
      const userData = {
        name: "Raj Kumar",
        email: "raj@example.com",
        password: "password123",
      };

      await registerUser(userData);

      await expect(registerUser(userData)).rejects.toThrow(
        "User already exists",
      );
    });

    test("should reject registration without name", async () => {
      await expect(
        registerUser({
          email: "raj@example.com",
          password: "password123",
        }),
      ).rejects.toThrow();
    });

    test("should reject registration without email", async () => {
      await expect(
        registerUser({
          name: "Raj Kumar",
          password: "password123",
        }),
      ).rejects.toThrow();
    });

    test("should reject registration without password", async () => {
      await expect(
        registerUser({
          name: "Raj Kumar",
          email: "raj@example.com",
        }),
      ).rejects.toThrow();
    });

    test("should reject invalid email format", async () => {
      await expect(
        registerUser({
          name: "Raj Kumar",
          email: "invalid-email",
          password: "password123",
        }),
      ).rejects.toThrow();
    });
  });

  // -------------------------
  // LOGIN TESTS
  // -------------------------

  describe("authenticateUser", () => {
    beforeEach(async () => {
      await registerUser({
        name: "Raj Kumar",
        email: "raj@example.com",
        password: "password123",
      });
    });

    test("should authenticate user with valid credentials", async () => {
      const user = await authenticateUser("raj@example.com", "password123");

      expect(user).not.toBeNull();
      expect(user.email).toBe("raj@example.com");
    });

    test("should return null for incorrect password", async () => {
      const user = await authenticateUser("raj@example.com", "wrongpassword");

      expect(user).toBeNull();
    });

    test("should return null for unknown email", async () => {
      const user = await authenticateUser("unknown@example.com", "password123");

      expect(user).toBeNull();
    });
  });
});
