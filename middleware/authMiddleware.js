import User from "../models/user.js";

export const loadCurrentUser = async (req, res, next) => {
  try {
    const userId = req.session.userId;
    if (!userId) {
      res.locals.currentUser = null;
      return next();
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return req.session.destroy((err) => {
        if (err) {
          return next(err);
        }

        res.clearCookie("sid");
        res.locals.currentUser = null;
        return next();
      });
    }

    req.user = user;
    res.locals.currentUser = user;
    return next();
  } catch (error) {
    next(error);
  }
};

export const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.redirect("/login");
  }

  return next();
};
