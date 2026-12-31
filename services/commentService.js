import { Comment, User } from "../models/index.js";

// Create a new comment
export const createComment = async (commentData) => {
  const { content, userId, postId } = commentData;

  const comment = await Comment.create({
    content,
    userId,
    postId,
  });

  return comment;
};

// Get all comments for a particular post
export const getCommentsByPost = async (postId) => {
  const comments = await Comment.findAll({
    where: { postId },
    include: [
      {
        model: User,
        as: "author",
        attributes: ["id", "name"],
      },
    ],
    order: [["createdAt", "ASC"]],
  });

  return comments;
};
