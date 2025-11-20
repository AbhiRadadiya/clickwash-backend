const { Schema, model } = require("mongoose");

const BookingSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    serviceId: {
      type: Schema.Types.ObjectId,
      ref: "service",
      required: true,
    },

    addonItems: [
      {
        type: Schema.Types.ObjectId,
        ref: "addon",
      },
    ],

    vehicleTypeId: {
      type: Schema.Types.ObjectId,
      ref: "vehicleType",
      required: true,
    },

    vehicleBrandModelId: {
      type: Schema.Types.ObjectId,
      ref: "vehicleBrandModel",
      required: true,
    },

    date: { type: String, required: true }, // "2025-11-22"
    startTime: { type: String, required: true }, // "10:00"
    endTime: { type: String, required: true }, // "10:30"

    address: {
      fullAddress: { type: String, required: true },
      lat: Number,
      lng: Number,
    },

    price: { type: Number, required: true },

    status: {
      type: String,
      enum: [
        "pending-payment",
        "payment-failed",
        "confirmed",
        "assigned",
        "ongoing",
        "completed",
        "cancelled",
      ],
      default: "pending-payment",
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    assignedWorker: {
      type: Schema.Types.ObjectId,
      ref: "worker",
      default: null,
    },

    notes: String,
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true, versionKey: false }
);

module.exports = model("booking", BookingSchema);
