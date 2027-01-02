import { describe, test, expect, jest, beforeEach } from "@jest/globals";

// Mock the service before importing the controller.
jest.unstable_mockModule("../../services/postService.js", () => ({
  createPost: jest.fn(),
  getAllPosts: jest.fn(),
  getPostById: jest.fn(),
  updatePost: jest.fn(),
  deletePost: jest.fn(),
}));

// Import the mocked service and controller.
const { createPost, getPostById, updatePost, deletePost } =
  await import("../../services/postService.js");

const { showCreatePost, create, edit, update, destroy } =
  await import("../../controllers/postController.js");

describe("Post Controller Tests", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      body: {
        title: "Learning Node.js",
        content: "Learning Node.js with Express.",
      },
      user: {
        id: 1,
      },
    };

    res = {
      render: jest.fn(),
      redirect: jest.fn(),
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    };

    next = jest.fn();
  });

  test("should render the create post page", () => {
    showCreatePost(req, res);

    expect(res.render).toHaveBeenCalledWith("posts/new", {
      errors: [],
      oldInput: {},
    });
  });

  test("should create a post successfully", async () => {
    createPost.mockResolvedValue({
      id: 1,
      title: "Learning Node.js",
    });

    await create(req, res, next);

    expect(createPost).toHaveBeenCalledWith({
      title: "Learning Node.js",
      content: "Learning Node.js with Express.",
      userId: 1,
    });

    expect(res.redirect).toHaveBeenCalledWith("/posts");
    expect(next).not.toHaveBeenCalled();
  });

  test("should use authenticated user ID instead of submitted user ID", async () => {
    req.body.userId = 999;

    createPost.mockResolvedValue({
      id: 1,
      title: "Learning Node.js",
    });

    await create(req, res, next);

    expect(createPost).toHaveBeenCalledWith({
      title: "Learning Node.js",
      content: "Learning Node.js with Express.",
      userId: 1,
    });
  });

  test("should pass error to next middleware when post creation fails", async () => {
    const error = new Error("Database error");

    createPost.mockRejectedValue(error);

    await create(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.redirect).not.toHaveBeenCalled();
  });

  test("should render edit post page", async () => {
    req.user = { id: 2, role: "user" };

    const post = {
      id: 1,
      title: "Old Title",
      content: "Old Content",
      userId: 2,
    };

    getPostById.mockResolvedValue(post);

    req.params = { id: "1" };

    await edit(req, res, next);

    expect(getPostById).toHaveBeenCalledWith("1");

    expect(res.render).toHaveBeenCalledWith("posts/edit", { post });
  });

  test("should update post successfully", async () => {
    const post = {
      id: 1,
      title: "Old Title",
      content: "Old Content",
      userId: 2,
    };

    getPostById.mockResolvedValue(post);

    req.params = { id: "1" };
    req.user = { id: 2, role: "user" };

    req.body = {
      title: "Updated Title",
      content: "Updated Content",
    };

    await update(req, res, next);

    expect(getPostById).toHaveBeenCalledWith("1");

    expect(updatePost).toHaveBeenCalledWith("1", {
      title: "Updated Title",
      content: "Updated Content",
    });

    expect(res.redirect).toHaveBeenCalledWith("/posts");
  });

  test("should pass errors to next middleware when update fails", async () => {
    const post = {
      id: 1,
      title: "Old Title",
      content: "Old Content",
      userId: 2,
    };

    getPostById.mockResolvedValue(post);

    req.params = { id: "1" };
    req.user = { id: 2, role: "user" };

    const error = new Error("Update failed");

    updatePost.mockRejectedValue(error);

    await update(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });

  test("should render edit page with post details", async () => {
    const post = {
      id: 1,
      title: "Old title",
      content: "Old content",
      userId: 10,
    };

    getPostById.mockResolvedValue(post);

    req.params = { id: "1" };
    req.user = { id: 10, role: "user" };

    await edit(req, res, next);

    expect(getPostById).toHaveBeenCalledWith("1");
    expect(res.render).toHaveBeenCalledWith("posts/edit", { post });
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
});
