import { registerUser, authenticateUser } from "../services/userService.js";

//display dashboard
export const dashboard = (req, res) => {
  res.render("users/dashboard", {
    user: req.user,
  });
};

// logout user
export const logout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) {
      return next(err);
    }

    res.clearCookie("sid", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
    res.redirect("/login");
  });
};

// Display login page
export const showLogin = (req, res) => {
  res.render("users/login", {
    error: null,
  });
};

// Handle login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Authenticate user
    const user = await authenticateUser(email, password);

    if (!user) {
      return res.status(401).render("users/login", {
        error: "Invalid email or password",
      });
    }

    // Regenerate session to prevent session fixation
    req.session.regenerate((err) => {
      if (err) {
        return next(err);
      }

      // Store user ID in session
      req.session.userId = user.id;

      // Save session before redirecting
      req.session.save((err) => {
        if (err) {
          return next(err);
        }

        return res.redirect("/dashboard");
      });
    });
  } catch (error) {
    next(error);
  }
};

export const showRegister = (req, res) => {
  res.render("users/register", {
    errors: [],
    oldInput: {},
  });
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    await registerUser({ name, email, password });

    res.redirect("/login");
  } catch (error) {
    console.error("Registration error:", error);

    res.status(400).render("users/register", {
      errors: [
        { msg: error.message || "An error occurred during registration" },
      ],
      oldInput: req.body,
    });
  }
};
