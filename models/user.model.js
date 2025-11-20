const { Schema, model } = require("mongoose");
const { logger } = require("../helpers");
const { hash } = require("bcryptjs");

const userSchema = new Schema(
  {
    firstName: { type: String },
    lastName: { type: String },
    mobileNo: { type: String, unique: true, required: true },
    password: String,
    roleId: { type: Schema.Types.ObjectId, ref: "role", required: true },
    city: String,
    state: String,
    language: { type: String, default: "English" },
    languageCode: { type: String, default: "en" },
    otp: {
      code: String,
      expireAt: Date,
    },
    // Customer vehicle information
    vehicles: [
      {
        vehicleTypeId: {
          type: Schema.Types.ObjectId,
          ref: "vehicleType",
        },
        brand: {
          type: Schema.Types.ObjectId,
          ref: "vehicleBrand",
        },
        model: {
          type: Schema.Types.ObjectId,
          ref: "vehicleModel",
        },
      },
    ],
    isVerified: { type: Boolean, default: false },
    notificationTopics: [{ type: String, default: ["notify_all"] }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

userSchema.pre("save", async function (next) {
  try {
    if (this.isModified("password") || this.isNew)
      this.password = await hash(this.password, 10);

    next();
  } catch (error) {
    logger.error(`PRE SAVE ERROR: ${error}`);
    next(error);
  }
});

userSchema.set("toJSON", {
  transform: function (doc, ret, opt) {
    delete ret["password"];
    return ret;
  },
});

let userModel = model("user", userSchema, "user");
module.exports = userModel;
