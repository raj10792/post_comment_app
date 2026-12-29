import express from "express";
import { showRegister, register } from "../controllers/userController.js";
import { registerValidation } from "../middleware/userValidation.js";

const router = express.Router();

// Registration form
router.get("/register", showRegister);

// Registration submission
router.post("/register", registerValidation, register);

export default router;
