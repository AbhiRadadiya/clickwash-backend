const { Schema, model } = require("mongoose");
const {VEHICLE_TYPE} = require("../json/enums.json");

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
    vehicleType: {
      type: String,
      required: true,
      enum: [VEHICLE_TYPE.CAR, VEHICLE_TYPE.BIKE],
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

module.exports = model("vehicleBrand", vehicleBrandSchema, "vehicleBrand");
