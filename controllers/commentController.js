import { createComment } from "../services/commentService.js";

export const create = async (req, res, next) => {
  try {
    const { content } = req.body;
    const { postId } = req.params;

    await createComment({
      content,
      userId: req.user.id,
      postId,
    });

    return res.redirect("/posts");
  } catch (error) {
    next(error);
  }
};
