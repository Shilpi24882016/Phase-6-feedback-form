const express = require("express");

const router = express.Router();

const {
  createFeedback,
  getAllFeedback,
} = require("../controllers/feedbackcontroller");

router.post("/feedback", createFeedback);

router.get("/getfeedback", getAllFeedback);

module.exports = router;
