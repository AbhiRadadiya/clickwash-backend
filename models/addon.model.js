const { Schema, model } = require("mongoose");

const addonSchema = new Schema(
  {
    name: { type: String, required: true },
    vehicleTypeId: {
      type: Schema.Types.ObjectId,
      ref: "vehicleType",
      default: null,
    },
    image: { type: String },
    durationTime: { type: Number, default: 0 },
    durationType: {
      type: String,
      enum: ["minutes", "hours"],
      default: "minutes",
    },
    price: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

let addonModel = model("addon", addonSchema, "addon");

module.exports = addonModel;
