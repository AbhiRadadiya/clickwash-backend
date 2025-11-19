const { Schema, model } = require("mongoose");
const { VEHICLE_TYPE } = require("../json/enums.json");

const services = new Schema(
  {
    title: { type: String, required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "serviceCategory", required: true },
    vehicleBrandId: { type: Schema.Types.ObjectId, ref: "vehicleBrandModel", required: true },
    vehicleType: {
      type: String,
      required: true,
      enum: [VEHICLE_TYPE.CAR, VEHICLE_TYPE.BIKE],
    },
    includedItems: [{  type : Schema.Types.ObjectId, ref: "ServiceItem" }],
    addonItems: [{ type: Schema.Types.ObjectId, ref: "addon" }],
    image: String,
    isPopular: { type: Boolean, default: false },
    description: { type: String },
    price: { type: Number, required: true },
    durationTime: { type: Number, required: true, default:30 }, // in minutes
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true, versionKey: false }
);

let serviceModel = model("service", services, "service");

module.exports = serviceModel;