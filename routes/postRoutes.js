import express from "express";

import {
  showCreatePost,
  create,
  index,
  edit,
  update,
  destroy,
} from "../controllers/postController.js";

import { requireAuth } from "../middleware/authMiddleware.js";
import { postValidation } from "../middleware/postValidation.js";

const router = express.Router();

router.get("/", index);

router.get("/new", requireAuth, showCreatePost);

router.post("/", requireAuth, postValidation, create);

// Edit post
router.get("/:id/edit", requireAuth, edit);

// Update post
router.post("/:id/update", requireAuth, postValidation, update);

router.post("/:id/delete", requireAuth, destroy);

export default router;
