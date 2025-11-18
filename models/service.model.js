const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Service description is required"],
    },
    vehicleType: {
      type: String,
      enum: ["car", "bike", "both"],
      required: true,
    },
    category: {
      type: String,
      enum: ["exterior", "interior", "full", "special"],
      required: true,
    },
    price: {
      car: {
        type: Number,
        default: 0,
      },
      bike: {
        type: Number,
        default: 0,
      },
    },
    duration: {
      type: Number, // in minutes
      required: true,
    },
    features: [String],
    image: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("service", serviceSchema, "service");
