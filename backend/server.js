require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const feedbackRoutes = require("./routes/feedbackroute");

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
  }),
);

app.use(express.json());

// Routes
app.use("/api", feedbackRoutes);

// Connect database and start server
connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(
        `Student feedback app is running at http://localhost:${port}`,
      );
    });
  })
  .catch((error) => {
    console.error("Could not start the server:", error.message);

    process.exitCode = 1;
  });
