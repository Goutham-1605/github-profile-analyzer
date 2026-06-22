require("dotenv").config();
const { initDB } = require("./src/config/schema");


initDB()
  .then(() => require("./src/app"))
  .catch((err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
  });
