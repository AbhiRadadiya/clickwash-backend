const Joi = require("joi");
const { validator } = require("../../helpers");

module.exports = {
  createVehicleSchema: validator({
    body: Joi.object({
      vehicleType: Joi.string().valid("four_wheeler", "bike").required(),
      brandId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required(),
      modelId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required(),
      variant: Joi.string().required(),
      fuelType: Joi.string().valid("petrol", "diesel", "electric", "hybrid").required(),
    }),
  }),

  createVehicleBrand : validator({
    body: Joi.object({
      name: Joi.string().required(),
      image: Joi.string().uri().optional(),
      vehicleType: Joi.string().valid("four_wheeler", "bike").required(),
      isActive: Joi.boolean().optional(),
    }),
  }),
  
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
