const { Schema, model } = require("mongoose");

const OrderSchema = new Schema(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: "booking",
      required: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    amount: { type: Number, required: true }, // in rupees
    currency: { type: String, default: "INR" },

    provider: {
      type: String,
      enum: ["razorpay", "stripe", "paytm"],
      default: "razorpay",
    },

    providerOrderId: String, // e.g. order_Dsd23jk23
    providerPaymentId: String, // e.g. pay_Jk23ks3s
    providerSignature: String, // used for verification

    status: {
      type: String,
      enum: ["created", "processing", "paid", "failed"],
      default: "created",
    },

    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true, versionKey: false }
);

module.exports = model("order", OrderSchema);
