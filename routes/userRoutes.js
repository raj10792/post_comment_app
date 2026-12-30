import express from "express";
import {
  showRegister,
  register,
  showLogin,
  login,
  logout,
  dashboard,
} from "../controllers/userController.js";
import { registerValidation } from "../middleware/userValidation.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

// dashboard
router.get("/dashboard", requireAuth, dashboard);
// Registration form
router.get("/register", showRegister);

// Registration submission
router.post("/register", registerValidation, register);

//login routes
router.get("/login", showLogin);
router.post("/login", login);

// logout route
router.post("/logout", requireAuth, logout);

export default router;
