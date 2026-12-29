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
