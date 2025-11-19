const { Schema, model } = require("mongoose");

const contactusSchema = new Schema(
  {
    firstName : {type: Schema.Types.String,required: true},
    lastName : {type: Schema.Types.String,required: true},
    email : {type: Schema.Types.String,required: true},
    phone : {type: Schema.Types.String,required: true},
    message : {type: Schema.Types.String,required: true},
    isActive: {type: Schema.Types.Boolean,default: true,required: true}
  },
  {
    timestamps: true,
    versionKey: false,
  }
);


const contactusModel = model("contactus", contactusSchema, "contactus");

module.exports = contactusModel;