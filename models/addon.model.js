const {Schema, model} = require("mongoose");

const addonSchema = new Schema(
    {
        name: { type: String, required: true },
        vehicleType: { type: String, required: true, enum: ["car", "bike"] },
        image: { type: String },
        price: { type: Number, required: true },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true, versionKey: false }
);

let addonModel = model("addon", addonSchema, "addon");

module.exports = addonModel;