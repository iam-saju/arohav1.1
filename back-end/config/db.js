const mongoose = require("mongoose");
const { isDemoMode, setStorageMode } = require("./runtime");
const { initializeDemoStore } = require("./demoStore");

const connectDB = async () => {
  if (isDemoMode()) {
    initializeDemoStore();
    console.log("Running in local storage mode.");
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: process.env.MONGO_DB || "hospitalDB"
    });

    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB Error:", error.message);
    setStorageMode("local");
    initializeDemoStore();
    console.log("Falling back to local storage mode.");
  }
};

module.exports = connectDB;
