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
  createPost,
  getAllPosts,
  updatePost,
  deletePost,
} from "../../services/postService.js";

describe("Post Service Tests", () => {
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

  beforeEach(async () => {
    await Post.destroy({ where: {} });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  test("should create a post successfully", async () => {
    const post = await createPost({
      title: "Learning Node.js",
      content: "Learning Node.js with Jest.",
      userId: user.id,
    });

    expect(post.title).toBe("Learning Node.js");
    expect(post.content).toBe("Learning Node.js with Jest.");
    expect(post.userId).toBe(user.id);
  });

  test("should reject post creation without title", async () => {
    await expect(
      createPost({
        title: "",
        content: "Some content",
        userId: user.id,
      }),
    ).rejects.toThrow();
  });

  test("should reject post creation without content", async () => {
    await expect(
      createPost({
        title: "Valid title",
        content: "",
        userId: user.id,
      }),
    ).rejects.toThrow();
  });

  test("should reject post creation without user ID", async () => {
    await expect(
      createPost({
        title: "Valid title",
        content: "Some content",
      }),
    ).rejects.toThrow();
  });

  test("should update a post successfully", async () => {
    const post = await Post.create({
      title: "Old Title",
      content: "Old Content",
      userId: user.id,
    });

    const updatedPost = await updatePost(post.id, {
      title: "Updated Title",
      content: "Updated Content",
    });

    expect(updatedPost.title).toBe("Updated Title");
    expect(updatedPost.content).toBe("Updated Content");
  });

  test("should return null when updating a non-existing post", async () => {
    const result = await updatePost(99999, {
      title: "Updated Title",
    });

    expect(result).toBeNull();
  });

  test("should delete a post successfully", async () => {
    const post = await Post.create({
      title: "Post to Delete",
      content: "This post will be deleted.",
      userId: user.id,
    });

    const result = await deletePost(post.id);

    expect(result).toBe(true);

    const deletedPost = await Post.findByPk(post.id);

    expect(deletedPost).toBeNull();
  });

  test("should return false when deleting a non-existing post", async () => {
    const result = await deletePost(99999);

    expect(result).toBe(false);
  });

  test("should prevent another user from deleting a post", async () => {
    const post = {
      id: 1,
      title: "Test Post",
      content: "Test Content",
      userId: 2,
    };

    getPostById.mockResolvedValue(post);

    req.params = { id: "1" };
    req.user = { id: 10, role: "user" };

    await destroy(req, res, next);

    expect(deletePost).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
  });

  test("should return all posts with author and comments", async () => {
    const post = await Post.create({
      title: "Learning Node.js",
      content: "Learning Express and Sequelize.",
      userId: user.id,
    });

    await Comment.create({
      content: "Great post!",
      userId: user.id,
      postId: post.id,
    });

    const posts = await getAllPosts();

    expect(posts).toHaveLength(1);

    expect(posts[0].title).toBe("Learning Node.js");

    // Verify post author
    expect(posts[0].author.name).toBe("Test User");

    // Verify comments
    expect(posts[0].comments).toHaveLength(1);
    expect(posts[0].comments[0].content).toBe("Great post!");

    // Verify comment author
    expect(posts[0].comments[0].author.name).toBe("Test User");
  });
});
