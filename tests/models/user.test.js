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
console.log("User attributes:", Object.keys(User.getAttributes()));

console.log("Role definition:", User.getAttributes().role);

describe("User Model Tests", () => {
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
    await User.destroy({ where: {} });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  test("should create a user successfully", async () => {
    const user = await User.create({
      name: "Raj Kumar",
      email: "raj@example.com",
      password: "hashed_password",
    });

    expect(user.id).toBeDefined();
    expect(user.name).toBe("Raj Kumar");
    expect(user.email).toBe("raj@example.com");
  });

  test("should reject user without name", async () => {
    await expect(
      User.create({
        email: "raj@example.com",
        password: "hashed_password",
      }),
    ).rejects.toThrow();
  });

  test("should reject user without email", async () => {
    await expect(
      User.create({
        name: "Raj Kumar",
        password: "hashed_password",
      }),
    ).rejects.toThrow();
  });

  test("should reject invalid email", async () => {
    await expect(
      User.create({
        name: "Raj Kumar",
        email: "invalid-email",
        password: "hashed_password",
      }),
    ).rejects.toThrow();
  });

  test("should reject duplicate email", async () => {
    const userData = {
      name: "Raj Kumar",
      email: "raj@example.com",
      password: "hashed_password",
    };

    await User.create(userData);

    await expect(User.create(userData)).rejects.toThrow();
  });

  test("should assign default role as user", async () => {
    const user = await User.create({
      name: "Raj Kumar",
      email: "raj@example.com",
      password: "hashed_password",
    });

    expect(user.role).toBe("user");
  });

  test("should reject invalid role", async () => {
    await expect(
      User.create({
        name: "Raj Kumar",
        email: "raj@example.com",
        password: "hashed_password",
        role: "superadmin",
      }),
    ).rejects.toThrow();
  });

  test("should exclude password from default query", async () => {
    await User.create({
      name: "Raj Kumar",
      email: "raj@example.com",
      password: "hashed_password",
    });

    const user = await User.findOne({
      where: { email: "raj@example.com" },
    });

    expect(user.password).toBeUndefined();
  });
});
