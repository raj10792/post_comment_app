import {
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";

import sequelize from "../../config/database.js";
import { User, Post, Comment } from "../../models/index.js";

describe("Comment Model Tests", () => {
  let user;
  let post;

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
    await Comment.destroy({ where: {} });
    await Post.destroy({ where: {} });
    await User.destroy({ where: {} });

    user = await User.create({
      name: "Raj Kumar",
      email: "raj@example.com",
      password: "hashed_password",
    });

    post = await Post.create({
      title: "First Post",
      content: "This is my first post",
      userId: user.id,
    });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  test("should create a comment successfully", async () => {
    const comment = await Comment.create({
      content: "Great post!",
      userId: user.id,
      postId: post.id,
    });

    expect(comment.id).toBeDefined();
    expect(comment.content).toBe("Great post!");
    expect(comment.userId).toBe(user.id);
    expect(comment.postId).toBe(post.id);
  });

  test("should reject comment without content", async () => {
    await expect(
      Comment.create({
        userId: user.id,
        postId: post.id,
      }),
    ).rejects.toThrow();
  });

  test("should reject comment without user ID", async () => {
    await expect(
      Comment.create({
        content: "Great post!",
        postId: post.id,
      }),
    ).rejects.toThrow();
  });

  test("should reject comment without post ID", async () => {
    await expect(
      Comment.create({
        content: "Great post!",
        userId: user.id,
      }),
    ).rejects.toThrow();
  });

  test("should associate comment with its author", async () => {
    await Comment.create({
      content: "Great post!",
      userId: user.id,
      postId: post.id,
    });

    const comment = await Comment.findOne({
      include: [{ model: User, as: "author" }],
    });

    expect(comment.author.name).toBe("Raj Kumar");
  });

  test("should associate comment with its post", async () => {
    await Comment.create({
      content: "Great post!",
      userId: user.id,
      postId: post.id,
    });

    const comment = await Comment.findOne({
      include: [{ model: Post, as: "post" }],
    });

    expect(comment.post.title).toBe("First Post");
  });
});
