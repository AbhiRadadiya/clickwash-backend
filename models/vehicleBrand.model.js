const mongoose = require("mongoose");

const vehicleBrandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Brand name is required"],
      trim: true,
    },
    image: {
      type: String,
      default: "",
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
vehicleBrandSchema.index({ vehicleType: 1, isActive: 1 });

module.exports = mongoose.model(
  "vehicleBrand",
  vehicleBrandSchema,
  "vehicleBrand"
);
