import express from "express";
import path from "path";
import { fileURLToPath } from "url";

import sessionMiddleware from "./config/session.js";
import { loadCurrentUser } from "./middleware/authMiddleware.js";
import userRoutes from "./routes/userRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";

import "./models/index.js";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.use(sessionMiddleware);
app.use(loadCurrentUser);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use("/", userRoutes);
app.use("/posts", postRoutes);
app.use("/posts", commentRoutes);

export default app;
