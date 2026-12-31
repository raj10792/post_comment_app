import express from "express";
import { create } from "../controllers/commentController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/:postId/comments", requireAuth, create);

export default router;
