const mongoose = require("mongoose");

// const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ai_prompt_library";
const MONGO_URI = process.env.MONGO_URI

const connectDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected successfully.");
  } catch (error) {
    console.warn(
      "MongoDB connection failed. Continuing in local-memory mode:",
      error.message,
    );
  }
};

module.exports = {
  MONGO_URI,
  connectDatabase,
};
