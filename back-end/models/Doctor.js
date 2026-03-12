const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    doctorId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      default: "",
    },
    avatar: {
      type: String,
      default: "DR",
    },
    specialty: {
      type: String,
      default: "",
    },
    department: {
      type: String,
      default: "",
    },
    qualification: {
      type: String,
      default: "",
    },
    experience: {
      type: Number,
      default: 0,
      min: 0,
    },
    licenseNo: {
      type: String,
      default: "",
      trim: true,
    },
    consultFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    schedule: {
      type: String,
      default: "Not set",
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);
