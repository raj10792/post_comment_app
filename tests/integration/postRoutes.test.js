import {
  describe,
  test,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";

import request from "supertest";
import bcrypt from "bcrypt";

import app from "../../app.js";
import sequelize from "../../config/database.js";
import { User, Post, Comment } from "../../models/index.js";
import { closeSessionPool } from "../../config/session.js";

describe("Post Routes Integration Tests", () => {
  let user;
  let agent;

  beforeAll(async () => {
    await sequelize.authenticate();

    if (
      process.env.NODE_ENV !== "test" ||
      !process.env.DB_NAME?.endsWith("_test")
    ) {
      throw new Error("Refusing to reset a non-test database!");
    }

    await sequelize.sync({ force: true });

    const hashedPassword = await bcrypt.hash("password123", 10);

    user = await User.create({
      name: "Test User",
      email: "test@example.com",
      password: hashedPassword,
    });

    agent = request.agent(app);
  });

  beforeEach(async () => {
    await Post.destroy({ where: {} });
  });

  afterAll(async () => {
    await sequelize.close();
    await closeSessionPool();
  });

  test("should redirect unauthenticated users to login", async () => {
    const response = await request(app).post("/posts").send({
      title: "Learning Node.js",
      content: "Learning Express and PostgreSQL",
    });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/login");
  });

  test("should create a post for authenticated user", async () => {
    await agent.post("/login").send({
      email: "test@example.com",
      password: "password123",
    });

    const postsPage = await agent.get("/posts");
    expect(postsPage.text).toContain("Create New Post");

    const response = await agent.post("/posts").send({
      title: "Learning Node.js",
      content: "Learning Express and PostgreSQL",
    });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/posts");

    const post = await Post.findOne({
      where: {
        title: "Learning Node.js",
      },
    });

    expect(post).not.toBeNull();
    expect(post.userId).toBe(user.id);
  });

  test("should display all posts with author details", async () => {
    // Create a post in the database
    await Post.create({
      title: "Learning Node.js",
      content: "Learning Express and Sequelize.",
      userId: user.id,
    });

    // Send GET request
    const response = await request(app).get("/posts");

    // Verify response
    expect(response.status).toBe(200);

    expect(response.text).toContain("Learning Node.js");
    expect(response.text).toContain("Learning Express and Sequelize.");
    expect(response.text).toContain("Test User");
  });

  test("should create a comment for an authenticated user", async () => {
    const post = await Post.create({
      title: "Testing Comments",
      content: "Learning integration testing.",
      userId: user.id,
    });

    await agent.post("/login").send({
      email: "test@example.com",
      password: "password123",
    });

    const response = await agent.post(`/posts/${post.id}/comments`).send({
      content: "This is my first comment!",
    });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/posts");

    const comment = await Comment.findOne({
      where: { postId: post.id },
    });

    expect(comment).not.toBeNull();
    expect(comment.content).toBe("This is my first comment!");
    expect(comment.userId).toBe(user.id);
  });

  test("authenticated owner can view edit post page", async () => {
    const post = await Post.create({
      title: "Original Title",
      content: "Original Content",
      userId: user.id,
    });

    const response = await agent.get(`/posts/${post.id}/edit`);

    expect(response.status).toBe(200);
    expect(response.text).toContain("Original Title");
    expect(response.text).toContain("Original Content");
  });

  test("authenticated owner can update their post", async () => {
    const post = await Post.create({
      title: "Original Title",
      content: "Original Content",
      userId: user.id,
    });

    const response = await agent.post(`/posts/${post.id}/update`).send({
      title: "Updated Title",
      content: "Updated Content",
    });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/posts");

    const updatedPost = await Post.findByPk(post.id);

    expect(updatedPost.title).toBe("Updated Title");
    expect(updatedPost.content).toBe("Updated Content");
  });

  test("user cannot update another users post", async () => {
    const anotherUser = await User.create({
      name: "Another User",
      email: "another@example.com",
      password: "hashed_password",
    });

    const post = await Post.create({
      title: "Original Title",
      content: "Original Content",
      userId: anotherUser.id,
    });

    const response = await agent.post(`/posts/${post.id}/update`).send({
      title: "Hacked Title",
      content: "Hacked Content",
    });

    expect(response.status).toBe(403);

    const unchangedPost = await Post.findByPk(post.id);
    expect(unchangedPost.title).toBe("Original Title");
  });

  test("post owner can delete their post", async () => {
    const post = await Post.create({
      title: "Post to Delete",
      content: "This post will be deleted",
      userId: user.id,
    });

    const response = await agent.post(`/posts/${post.id}/delete`);

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe("/posts");

    const deletedPost = await Post.findByPk(post.id);
    expect(deletedPost).toBeNull();
  });
});
