import { registerUser } from "../services/userService.js";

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
