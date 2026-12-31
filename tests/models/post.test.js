import {
  jest,
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";

import sequelize from "../../config/database.js";
import { User, Post } from "../../models/index.js";

describe("Post Model Tests", () => {
  let user;

  beforeAll(async () => {
    await sequelize.authenticate();

    if (
      process.env.NODE_ENV !== "test" ||
      !process.env.DB_NAME?.endsWith("_test")
    ) {
      throw new Error("Refusing to reset a non-test database!");
    }

    await sequelize.sync({ force: true });

    user = await User.create({
      name: "Test User",
      email: "test@example.com",
      password: "hashed_password",
    });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  beforeEach(async () => {
    await Post.destroy({ where: {} });
  });

  test("should create a post with valid data", async () => {
    const post = await Post.create({
      title: "Learning Node.js",
      content: "I am learning Node.js with Express.",
      userId: user.id,
    });

    expect(post.title).toBe("Learning Node.js");
    expect(post.content).toBe("I am learning Node.js with Express.");
    expect(post.userId).toBe(user.id);
  });

  test("should not create a post without title", async () => {
    await expect(
      Post.create({
        title: "",
        content: "Some content",
        userId: user.id,
      }),
    ).rejects.toThrow();
  });

  test("should not create a post with a short title", async () => {
    await expect(
      Post.create({
        title: "Hi",
        content: "Some content",
        userId: user.id,
      }),
    ).rejects.toThrow();
  });

  test("should not create a post without content", async () => {
    await expect(
      Post.create({
        title: "Valid title",
        content: "",
        userId: user.id,
      }),
    ).rejects.toThrow();
  });
});
