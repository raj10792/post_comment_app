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
import {
  createComment,
  getCommentsByPost,
} from "../../services/commentService.js";

describe("Comment Service Tests", () => {
  let user;
  let post;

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

    post = await Post.create({
      title: "Learning Node.js",
      content: "Learning Node.js with Express.",
      userId: user.id,
    });
  });

  beforeEach(async () => {
    await Comment.destroy({ where: {} });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  test("should create a comment successfully", async () => {
    const comment = await createComment({
      content: "Great post!",
      userId: user.id,
      postId: post.id,
    });

    expect(comment).toBeDefined();
    expect(comment.content).toBe("Great post!");
    expect(comment.userId).toBe(user.id);
    expect(comment.postId).toBe(post.id);
  });

  test("should reject comment creation without content", async () => {
    await expect(
      createComment({
        content: "",
        userId: user.id,
        postId: post.id,
      }),
    ).rejects.toThrow();
  });

  test("should reject comment creation without user ID", async () => {
    await expect(
      createComment({
        content: "Great post!",
        postId: post.id,
      }),
    ).rejects.toThrow();
  });

  test("should return comments for a particular post", async () => {
    await createComment({
      content: "First comment",
      userId: user.id,
      postId: post.id,
    });

    await createComment({
      content: "Second comment",
      userId: user.id,
      postId: post.id,
    });

    const comments = await getCommentsByPost(post.id);

    expect(comments).toHaveLength(2);
    expect(comments[0].content).toBe("First comment");
    expect(comments[0].author.name).toBe("Test User");
  });
});
