const { Schema, model } = require("mongoose");

const timeSlotSchema = new Schema(
  {
    date: { type: Date, required: true },
    start: { type: String, required: true }, // "09:00"
    end: { type: String, required: true }, // "09:30"
    capacity: { type: Number, default: 1 },
    booked: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

let timeSlotModel = model("timeSlot", timeSlotSchema, "timeSlot");

module.exports = timeSlotModel;
