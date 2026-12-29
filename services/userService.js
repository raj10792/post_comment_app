import bcrypt from "bcrypt";
import User from "../models/user.js";

export const registerUser = async (userData) => {
  const { name, email, password } = userData;

  // Check if the user already exists

  const existingUser = await User.unscoped().findOne({ where: { email } });

  if (existingUser) {
    throw new Error("User already exists");
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create the new user
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  return user;
};

// Login authentication

export const authenticateUser = async (email, password) => {
  // Find user by email
  const user = await User.unscoped().findOne({ where: { email } });

  // Check whether user exists
  if (!user) {
    return null;
  }

  // Compare entered password with stored hash
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return null;
  }

  return user;
};
