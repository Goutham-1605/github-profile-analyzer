const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const profileRoutes = require("./routes/profile.routes");
const { testConnection } = require("./config/db");

const app = express();


app.use(helmet());
app.use(cors());
app.use(express.json());


const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 50,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api/", limiter);


app.use("/api/profiles", profileRoutes);


app.get("/", (req, res) => {
  res.json({
    message: "GitHub Profile Analyzer API",
    version: "1.0.0",
    endpoints: {
      analyze: "POST /api/profiles/analyze/:username",
      getAll: "GET /api/profiles",
      getOne: "GET /api/profiles/:username",
      delete: "DELETE /api/profiles/:username",
      compare: "GET /api/profiles/compare?users=user1,user2",
    },
  });
});


app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!", details: err.message });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  await testConnection();
});

module.exports = app;
