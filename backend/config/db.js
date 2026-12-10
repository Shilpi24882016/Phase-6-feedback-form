const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Add your MongoDB Atlas URI to backend/.env.");
  }

  await mongoose.connect(uri);
  console.log("MongoDB connected successfully.");
};

module.exports = connectDB