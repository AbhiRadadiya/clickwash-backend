const Joi = require("joi");
const { validator } = require("../../helpers");

module.exports = {
  getVehicleBrandsSchema: validator(
    {
      query: Joi.object({
        vehicleType: Joi.string().valid("four_wheeler", "bike").required(),
      }),
    },
    { isProtected: true }
  ),

  getVehicleModelsSchema: validator(
    {
      query: Joi.object({
        brandId: Joi.string()
          .pattern(/^[0-9a-fA-F]{24}$/)
          .required(),
      }),
    },
    { isProtected: true }
  ),
};
