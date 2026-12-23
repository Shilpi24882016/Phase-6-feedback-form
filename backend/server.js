require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const connectDB = require("./config/db");
const Feedback = require("./model/feedback");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
  }),
);

app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "../frontend")));

// 1. CREATE FEEDBACK - POST
app.post("/api/feedback", async (req, res) => {
  try {
    const feedback = await Feedback.create(req.body);

    res.status(201).json({
      message: "Feedback submitted successfully",
      feedback,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }

  console.error(error);

  res.status(500).json({
    message: "Server error while saving feedback",
  });
});

// 2. READ FEEDBACK - GET
app.get("/api/feedback", async (req, res) => {
  try {
    const feedback = await Feedback.find().sort({ createdAt: -1 }).limit(100);

    res.status(200).json(feedback);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error while fetching feedback",
    });
  }
});

// 3. UPDATE FEEDBACK - PUT
app.put("/api/feedback/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Check whether ID is valid
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid feedback ID",
      });
    }

    const { name, course, rating, comments } = req.body;

    const updatedFeedback = await Feedback.findByIdAndUpdate(
      id,
      {
        name,
        course,
        rating,
        comments,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedFeedback) {
      return res.status(404).json({
        message: "Feedback not found",
      });
    }

    res.status(200).json({
      message: "Feedback updated successfully",
      feedback: updatedFeedback,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error(error);

    res.status(500).json({
      message: "Server error while updating feedback",
    });
  }
});

// 4. DELETE FEEDBACK - DELETE
app.delete("/api/feedback/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid feedback ID",
      });
    }

    const deletedFeedback = await Feedback.findByIdAndDelete(id);

    if (!deletedFeedback) {
      return res.status(404).json({
        message: "Feedback not found",
      });
    }

    res.status(200).json({
      message: "Feedback deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error while deleting feedback",
    });
  }
});

// Start server only after database connection
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
    process.exit(1);
  });
