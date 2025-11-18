const mongoose = require("mongoose");

const vehicleModelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Model name is required"],
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "vehicleBrand",
      required: [true, "Brand reference is required"],
    },
    vehicleType: {
      type: String,
      required: true,
      enum: ["four_wheeler", "bike"],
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

// Index for faster queries
vehicleModelSchema.index({ brand: 1, vehicleType: 1, isActive: 1 });

module.exports = mongoose.model(
  "vehicleModel",
  vehicleModelSchema,
  "vehicleModel"
);
