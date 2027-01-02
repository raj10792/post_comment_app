import { describe, test, expect, beforeEach, jest } from "@jest/globals";

jest.unstable_mockModule("../../models/user.js", () => ({
  default: {
    findByPk: jest.fn(),
  },
}));

const { default: User } = await import("../../models/user.js");

const { loadCurrentUser, requireAuth } =
  await import("../../middleware/authMiddleware.js");

describe("Authentication Middleware Tests", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      session: {
        userId: 1,
        destroy: jest.fn((callback) => callback(null)),
      },
    };

    res = {
      locals: {},
      redirect: jest.fn(),
      clearCookie: jest.fn(),
    };

    next = jest.fn();
  });

  describe("loadCurrentUser", () => {
    test("should load user from session", async () => {
      const user = {
        id: 1,
        name: "Raj Kumar",
      };

      User.findByPk.mockResolvedValue(user);

      await loadCurrentUser(req, res, next);

      expect(User.findByPk).toHaveBeenCalledWith(1);
      expect(req.user).toEqual(user);
      expect(res.locals.currentUser).toEqual(user);
      expect(next).toHaveBeenCalled();
    });

    test("should continue when user is not logged in", async () => {
      req.session.userId = null;

      await loadCurrentUser(req, res, next);

      expect(res.locals.currentUser).toBeNull();
      expect(next).toHaveBeenCalled();
    });

    test("should destroy session when user no longer exists", async () => {
      User.findByPk.mockResolvedValue(null);

      await loadCurrentUser(req, res, next);

      expect(req.session.destroy).toHaveBeenCalled();
      expect(res.clearCookie).toHaveBeenCalledWith("sid");
      expect(res.locals.currentUser).toBeNull();
      expect(next).toHaveBeenCalled();
    });

    test("should pass database errors to next", async () => {
      const error = new Error("Database error");

      User.findByPk.mockRejectedValue(error);

      await loadCurrentUser(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("requireAuth", () => {
    test("should allow authenticated users", () => {
      req.user = { id: 1 };

      requireAuth(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.redirect).not.toHaveBeenCalled();
    });

    test("should redirect unauthenticated users", () => {
      req.user = null;

      requireAuth(req, res, next);

      expect(res.redirect).toHaveBeenCalledWith("/login");
      expect(next).not.toHaveBeenCalled();
    });
  });
});
