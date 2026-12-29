import User from "../models/user.js";

export const requireAuth = async (req, res, next) => {
  try {
    // Check whether user ID exists in session
    if (!req.session.userId) {
      return res.redirect("/login");
    }

    // Find logged-in user
    const user = await User.findByPk(req.session.userId);

    // Check whether user still exists
    if (!user) {
      return req.session.destroy((err) => {
        if (err) {
          return next(err);
        }

        res.clearCookie("sid");
        return res.redirect("/login");
      });
    }
    // Make user available in controllers and EJS
    req.user = user;
    res.locals.currentUser = user;

    next();
  } catch (error) {
    next(error);
  }
};
