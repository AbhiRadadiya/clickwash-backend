const { Schema, model } = require("mongoose");

const serviceItemSchema = new Schema(
  {
    title: { type: String, required: true },
    icon: { type: String },
  },
  { timestamps: true, versionKey: false }
);

let serviceItemModel = model("serviceItem", serviceItemSchema, "serviceItem");

module.exports = serviceItemModel;
