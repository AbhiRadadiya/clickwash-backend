const mongoose = require("mongoose");
const {
  ENUM: { ROLE },
} = require("../helpers/constant.helper");

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: [ROLE.CUSTOMER, ROLE.SERVICE_PROVIDER, ROLE.ADMIN],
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

module.exports = mongoose.model("role", roleSchema, "role");
