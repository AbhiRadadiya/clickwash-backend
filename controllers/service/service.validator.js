const Joi = require("joi");
const validator = require("../../middleware/validator");
const { VEHICLE_TYPE } = require("../../json/enums.json");

module.exports = {
  create: validator({
    body: Joi.object({
      title: Joi.string().required(),
      categoryId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({ "string.pattern.base": "Invalid category ID" }),
      vehicleBrandId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({ "string.pattern.base": "Invalid vehicle brand ID" }),
      vehicleType: Joi.string()
        .valid(VEHICLE_TYPE.CAR, VEHICLE_TYPE.BIKE)
        .required(),
      includedItems: Joi.array()
        .items(Joi.string().pattern(/^[0-9a-fA-F]{24}$/))
        .optional(),
      addonItems: Joi.array()
        .items(Joi.string().pattern(/^[0-9a-fA-F]{24}$/))
        .optional(),
      image: Joi.string().optional().allow(""),
      isPopular: Joi.boolean().optional().default(false),
      description: Joi.string().optional().allow(""),
      price: Joi.number().min(0).required(),
      durationTime: Joi.number().integer().min(1).optional().default(30),
      isActive: Joi.boolean().optional().default(true),
    }),
  }),

  update: validator({
    body: Joi.object({
      title: Joi.string().optional(),
      categoryId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .optional(),
      vehicleBrandId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .optional(),
      vehicleType: Joi.string()
        .valid(VEHICLE_TYPE.CAR, VEHICLE_TYPE.BIKE)
        .optional(),
      includedItems: Joi.array()
        .items(Joi.string().pattern(/^[0-9a-fA-F]{24}$/))
        .optional(),
      addonItems: Joi.array()
        .items(Joi.string().pattern(/^[0-9a-fA-F]{24}$/))
        .optional(),
      image: Joi.string().optional().allow(""),
      isPopular: Joi.boolean().optional(),
      description: Joi.string().optional().allow(""),
      price: Joi.number().min(0).optional(),
      durationTime: Joi.number().integer().min(1).optional(),
      isActive: Joi.boolean().optional(),
    }),
    params: Joi.object({
      _id: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .message("Invalid ID")
        .required(),
    }),
  }),

  delete: validator({
    params: Joi.object({
      _id: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .message("Invalid ID")
        .required(),
    }),
  }),

  fetch: validator({
    query: Joi.object({
      page: Joi.number().optional().default(1),
      limit: Joi.number().optional().default(100),
      sortBy: Joi.string().optional(),
      sortOrder: Joi.number().optional(),
      search: Joi.string().optional(),
      _id: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .message("Invalid ID")
        .optional(),
      categoryId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .optional(),
      vehicleType: Joi.string()
        .valid(VEHICLE_TYPE.CAR, VEHICLE_TYPE.BIKE)
        .optional(),
      isPopular: Joi.boolean().optional(),
      isActive: Joi.boolean().optional(),
    }),
  }),

  fetchById: validator({
    params: Joi.object({
      _id: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .message("Invalid ID")
        .required(),
    }),
  }),
};
