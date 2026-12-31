import {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
} from "../services/postService.js";

import { canManagePost } from "../policies/postPolicy.js";

// show new post form
export const showCreatePost = (req, res) => {
  res.render("posts/new", {
    errors: [],
    oldInput: {},
  });
};

export const create = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    await createPost({
      title,
      content,
      userId: req.user.id,
    });
    return res.redirect("/posts");
  } catch (error) {
    next(error);
  }
};

export const index = async (req, res, next) => {
  try {
    const posts = await getAllPosts();

    return res.render("posts/index", {
      posts,
    });
  } catch (error) {
    next(error);
  }
};

export const edit = async (req, res, next) => {
  try {
    const post = await getPostById(req.params.id);

    if (!post) {
      return res.status(404).send("Post not found");
    }

    if (!canManagePost(req.user, post)) {
      return res.status(403).send("Forbidden");
    }

    return res.render("posts/edit", { post });
  } catch (error) {
    next(error);
  }
};

export const update = async (req, res, next) => {
  try {
    const post = await getPostById(req.params.id);

    if (!post) {
      return res.status(404).send("Post not found");
    }

    if (!canManagePost(req.user, post)) {
      return res.status(403).send("Forbidden");
    }

    await updatePost(req.params.id, {
      title: req.body.title,
      content: req.body.content,
    });

    return res.redirect("/posts");
  } catch (error) {
    next(error);
  }
};

export const destroy = async (req, res, next) => {
  try {
    const post = await getPostById(req.params.id);

    if (!post) {
      return res.status(404).send("Post not found");
    }

    if (!canManagePost(req.user, post)) {
      return res.status(403).send("Forbidden");
    }

    await deletePost(req.params.id);

    return res.redirect("/posts");
  } catch (error) {
    next(error);
  }
};
