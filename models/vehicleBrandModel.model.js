const { Schema, model } = require("mongoose");

const vehicleBrandModel = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    brandId: {
      type: Schema.Types.ObjectId,
      ref: "vehicleBrand",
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
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = model(
  "vehicleBrandModel",
  vehicleBrandModel,
  "vehicleBrandModel"
);
