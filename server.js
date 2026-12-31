import "dotenv/config";

import app from "./app.js";
import sequelize from "./config/database.js";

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
