import express from "express";
import path from "path";
import { fileURLToPath } from "url";

import sequelize from "./config/database.js";
import sessionMiddleware from "./config/session.js";

import "./models/index.js";

import userRoutes from "./routes/userRoutes.js";

const app = express();

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// EJS configuration
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Static files
app.use(express.static(path.join(__dirname, "public")));

// Session middleware
app.use(sessionMiddleware);

// Routes
app.use("/", userRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to Post Comment Application");
});

// Start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await sequelize.authenticate();

    console.log("Database connected successfully!");

    // Create database tables
    await sequelize.sync();

    console.log("Database tables synchronized!");

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Application startup failed:", error);

    process.exit(1);
  }
};

startServer();
