const Joi = require("joi");
const { validator } = require("../../helpers");

module.exports = {
  createServiceSchema: validator(
    {
      body: Joi.object({
        name: Joi.string().min(2).required().messages({
          "string.min": "Service name must be at least 2 characters long",
          "any.required": "Service name is required",
        }),
        description: Joi.string().required().messages({
          "any.required": "Description is required",
        }),
        vehicleType: Joi.string()
          .valid("car", "bike", "both")
          .required()
          .messages({
            "any.only": "Vehicle type must be car, bike, or both",
            "any.required": "Vehicle type is required",
          }),
        category: Joi.string()
          .valid("exterior", "interior", "full", "special")
          .required()
          .messages({
            "any.only": "Invalid category",
            "any.required": "Category is required",
          }),
        duration: Joi.number().integer().min(1).required().messages({
          "number.min": "Duration must be a positive number",
          "any.required": "Duration is required",
        }),
        price: Joi.object({
          car: Joi.number().min(0).optional(),
          bike: Joi.number().min(0).optional(),
        }).optional(),
        features: Joi.array().items(Joi.string()).optional(),
        isActive: Joi.boolean().optional(),
      }),
    },
    { isProtected: true }
  ),

  updateServiceSchema: validator(
    {
      body: Joi.object({
        name: Joi.string().min(2).optional(),
        description: Joi.string().optional(),
        vehicleType: Joi.string().valid("car", "bike", "both").optional(),
        category: Joi.string()
          .valid("exterior", "interior", "full", "special")
          .optional(),
        duration: Joi.number().integer().min(1).optional(),
        price: Joi.object({
          car: Joi.number().min(0).optional(),
          bike: Joi.number().min(0).optional(),
        }).optional(),
        features: Joi.array().items(Joi.string()).optional(),
        isActive: Joi.boolean().optional(),
      }),
    },
    { isProtected: true }
  ),
};
