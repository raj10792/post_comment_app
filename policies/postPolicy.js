export const canManagePost = (user, post) => {
  if (!user || !post) {
    return false;
  }

  // Admin can manage every post
  if (user.role === "admin") {
    return true;
  }

  // Owner can manage their own post
  return user.id === post.userId;
};
