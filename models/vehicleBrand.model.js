const { Schema, model } = require("mongoose");
const { VEHICLE_TYPE } = require("../json/enums.json");

const vehicleBrandSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    vehicleTypeId: {
      type: Schema.Types.ObjectId,
      ref: "vehicleType",
      required: true,
    },
    isPopular: {
      type: Boolean,
      default: false,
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
vehicleBrandSchema.index({ vehicleTypeId: 1, isActive: 1 });

module.exports = model("vehicleBrand", vehicleBrandSchema, "vehicleBrand");
