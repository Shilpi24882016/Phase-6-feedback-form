const Feedback = require("../model/feedback");

// Create new feedback
const createFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.create(req.body);

    res.status(201).json(feedback);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error("Could not save feedback:", error.message);

    res.status(500).json({
      message: "Could not save feedback.",
    });
  }
};

// Get all feedback
const getAllFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find().sort({ createdAt: -1 }).limit(100);

    res.status(200).json(feedback);
  } catch (error) {
    console.error("Could not load feedback:", error.message);

    res.status(500).json({
      message: "Could not load feedback.",
    });
  }
};

// Export controller functions
module.exports = {
  createFeedback,
  getAllFeedback,
};
