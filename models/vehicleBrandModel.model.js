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
    vehicleType: {
      type: String,
        required: true,
        enum: ["car", "bike"],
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

module.exports = model("vehicleBrandModel", vehicleBrandModel, "vehicleBrandModel");