import { describe, test, expect, beforeEach, jest } from "@jest/globals";

// Mock user service
jest.unstable_mockModule("../../services/userService.js", () => ({
  registerUser: jest.fn(),
  authenticateUser: jest.fn(),
}));

const { registerUser, authenticateUser } =
  await import("../../services/userService.js");

const { dashboard, logout, showLogin, login, showRegister, register } =
  await import("../../controllers/userController.js");

describe("User Controller Tests", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      body: {},
      user: { id: 1, name: "Raj Kumar" },
      session: {
        userId: 1,
        regenerate: jest.fn((callback) => callback(null)),
        save: jest.fn((callback) => callback(null)),
        destroy: jest.fn((callback) => callback(null)),
      },
    };

    res = {
      render: jest.fn(),
      redirect: jest.fn(),
      status: jest.fn().mockReturnThis(),
      clearCookie: jest.fn(),
    };

    next = jest.fn();
  });

  // -------------------------
  // DASHBOARD
  // -------------------------

  describe("dashboard", () => {
    test("should render dashboard with current user", () => {
      dashboard(req, res);

      expect(res.render).toHaveBeenCalledWith("users/dashboard", {
        user: req.user,
      });
    });
  });

  // -------------------------
  // SHOW LOGIN
  // -------------------------

  describe("showLogin", () => {
    test("should render login page", () => {
      showLogin(req, res);

      expect(res.render).toHaveBeenCalledWith("users/login", { error: null });
    });
  });

  // -------------------------
  // LOGIN
  // -------------------------

  describe("login", () => {
    test("should login with valid credentials", async () => {
      req.body = {
        email: "raj@example.com",
        password: "password123",
      };

      authenticateUser.mockResolvedValue({
        id: 1,
        email: "raj@example.com",
      });

      await login(req, res, next);

      expect(authenticateUser).toHaveBeenCalledWith(
        "raj@example.com",
        "password123",
      );

      expect(req.session.regenerate).toHaveBeenCalled();
      expect(req.session.userId).toBe(1);
      expect(req.session.save).toHaveBeenCalled();
      expect(res.redirect).toHaveBeenCalledWith("/dashboard");
    });

    test("should reject invalid credentials", async () => {
      req.body = {
        email: "raj@example.com",
        password: "wrongpassword",
      };

      authenticateUser.mockResolvedValue(null);

      await login(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);

      expect(res.render).toHaveBeenCalledWith("users/login", {
        error: "Invalid email or password",
      });
    });

    test("should pass authentication errors to next", async () => {
      const error = new Error("Database error");

      authenticateUser.mockRejectedValue(error);

      await login(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });

    test("should handle session regeneration error", async () => {
      req.body = {
        email: "raj@example.com",
        password: "password123",
      };

      const error = new Error("Session regeneration failed");

      authenticateUser.mockResolvedValue({ id: 1 });

      req.session.regenerate = jest.fn((callback) => callback(error));

      await login(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });

    test("should handle session save error", async () => {
      req.body = {
        email: "raj@example.com",
        password: "password123",
      };

      const error = new Error("Session save failed");

      authenticateUser.mockResolvedValue({ id: 1 });

      req.session.save = jest.fn((callback) => callback(error));

      await login(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  // -------------------------
  // SHOW REGISTER
  // -------------------------

  describe("showRegister", () => {
    test("should render registration page", () => {
      showRegister(req, res);

      expect(res.render).toHaveBeenCalledWith("users/register", {
        errors: [],
        oldInput: {},
      });
    });
  });

  // -------------------------
  // REGISTER
  // -------------------------

  describe("register", () => {
    test("should register user successfully", async () => {
      req.body = {
        name: "Raj Kumar",
        email: "raj@example.com",
        password: "password123",
      };

      registerUser.mockResolvedValue({
        id: 1,
        name: "Raj Kumar",
        email: "raj@example.com",
      });

      await register(req, res);

      expect(registerUser).toHaveBeenCalledWith(req.body);
      expect(res.redirect).toHaveBeenCalledWith("/login");
    });

    test("should show error for duplicate email", async () => {
      req.body = {
        name: "Raj Kumar",
        email: "raj@example.com",
        password: "password123",
      };

      registerUser.mockRejectedValue(new Error("User already exists"));

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(400);

      expect(res.render).toHaveBeenCalledWith("users/register", {
        errors: [{ msg: "User already exists" }],
        oldInput: req.body,
      });

      const consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(400);

      consoleSpy.mockRestore();
    });
  });

  // -------------------------
  // LOGOUT
  // -------------------------

  describe("logout", () => {
    test("should destroy session and redirect to login", () => {
      logout(req, res, next);

      expect(req.session.destroy).toHaveBeenCalled();

      expect(res.clearCookie).toHaveBeenCalledWith("sid", expect.any(Object));

      expect(res.redirect).toHaveBeenCalledWith("/login");
    });

    test("should pass session destroy error to next", () => {
      const error = new Error("Session destruction failed");

      req.session.destroy = jest.fn((callback) => callback(error));

      logout(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
