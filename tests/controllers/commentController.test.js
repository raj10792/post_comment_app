import { describe, test, expect, jest, beforeEach } from "@jest/globals";

jest.unstable_mockModule("../../services/commentService.js", () => ({
  createComment: jest.fn(),
}));

const { createComment } = await import("../../services/commentService.js");

const { create } = await import("../../controllers/commentController.js");

describe("Comment Controller Tests", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      body: {
        content: "Great post!",
      },
      params: {
        postId: "10",
      },
      user: {
        id: 2,
      },
    };

    res = {
      redirect: jest.fn(),
    };

    next = jest.fn();
  });

  test("should create a comment successfully", async () => {
    createComment.mockResolvedValue({
      id: 1,
      content: "Great post!",
    });

    await create(req, res, next);

    expect(createComment).toHaveBeenCalledWith({
      content: "Great post!",
      userId: 2,
      postId: "10",
    });

    expect(res.redirect).toHaveBeenCalledWith("/posts");
    expect(next).not.toHaveBeenCalled();
  });

  test("should use authenticated user ID instead of submitted user ID", async () => {
    req.body.userId = 999;

    createComment.mockResolvedValue({ id: 1 });

    await create(req, res, next);

    expect(createComment).toHaveBeenCalledWith({
      content: "Great post!",
      userId: 2,
      postId: "10",
    });
  });

  test("should pass errors to next middleware", async () => {
    const error = new Error("Database error");

    createComment.mockRejectedValue(error);

    await create(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.redirect).not.toHaveBeenCalled();
  });
});
