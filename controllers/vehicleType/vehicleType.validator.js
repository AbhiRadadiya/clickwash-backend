const Joi = require("joi");
const validator = require("../../middleware/validator");
const { VEHICLE_TYPE } = require("../../json/enums.json");

module.exports = {
  create: validator({
    body: Joi.object({
      name: Joi.string().required(),
      description: Joi.string().optional(),
      image: Joi.string().optional().allow(""),
      isActive: Joi.boolean().optional(),
    }),
  }),

  update: validator({
    body: Joi.object({
      name: Joi.string().optional(),
      description: Joi.string().optional(),
      image: Joi.string().optional().allow(""),
      isActive: Joi.boolean().optional(),
    }),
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
      sortBy: Joi.string().optional().default("createdAt"),
      sortOrder: Joi.number().optional().default(-1),
      search: Joi.string().optional(),
      isActive: Joi.boolean().optional(),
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
};
