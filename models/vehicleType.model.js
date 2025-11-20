const {Schema, model} = require("mongoose");
const { VEHICLE_TYPE } = require("../json/enums.json");

const vehicleTypeSchema = new Schema(
    {
        name: { type: String, required: true, },
        description: { type: String },
        isActive: { type: Boolean, default: true },
        image: String,
    },
    { timestamps: true, versionKey: false }
);

const vehicleTypeModel = model("vehicleType", vehicleTypeSchema, "vehicleType");

module.exports = vehicleTypeModel;