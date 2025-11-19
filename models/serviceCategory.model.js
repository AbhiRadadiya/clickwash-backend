const { Schema, model } = require("mongoose");

const serviceCategorySchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    image: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

let serviceCategoryModel = model("serviceCategory", serviceCategorySchema,"serviceCategory");

module.exports = serviceCategoryModel;
