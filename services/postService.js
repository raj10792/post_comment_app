import Post from "../models/post.js";
import User from "../models/user.js";
import Comment from "../models/comment.js";

//Create a new post
export const createPost = async (postData) => {
  try {
    const { title, content, userId } = postData;
    // Create a new post
    const post = await Post.create({ title, content, userId });

    return post;
  } catch (error) {
    throw error;
  }
};

export const getAllPosts = async () => {
  const posts = await Post.findAll({
    include: [
      {
        model: User,
        as: "author",
        attributes: ["id", "name"],
      },
      {
        model: Comment,
        as: "comments",
        include: [
          {
            model: User,
            as: "author",
            attributes: ["id", "name"],
          },
        ],
      },
    ],
    order: [["createdAt", "DESC"]],
  });

  return posts;
};

export const updatePost = async (postId, postData) => {
  const post = await Post.findByPk(postId);

  if (!post) {
    return null;
  }

  await post.update(postData);

  return post;
};

export const deletePost = async (postId) => {
  const post = await Post.findByPk(postId);

  if (!post) {
    return false;
  }

  await post.destroy();

  return true;
};

export const getPostById = async (postId) => {
  return await Post.findByPk(postId);
};
