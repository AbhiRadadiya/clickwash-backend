const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {
  create: validator({
    body: Joi.object({
      name: Joi.string().required(),
      vehicleTypeId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required(),
      image: Joi.string().optional().allow(""),
      price: Joi.number().min(0).required(),
      isActive: Joi.boolean().optional().default(true),
    }),
  }),

  update: validator({
    body: Joi.object({
      name: Joi.string().optional(),
      vehicleTypeId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .optional(),
      image: Joi.string().optional().allow(""),
      price: Joi.number().min(0).optional(),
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
      vehicleTypeId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .optional(),
      isActive: Joi.boolean().optional(),
    }),
  }),
};
