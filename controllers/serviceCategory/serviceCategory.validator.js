const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {
  create: validator({
    body: Joi.object({
      name: Joi.string().required(),
      slug: Joi.string().required(),
      image: Joi.string().optional().allow(""),
      isActive: Joi.boolean().optional().default(true),
    }),
  }),

  update: validator({
    body: Joi.object({
      name: Joi.string().optional(),
      slug: Joi.string().optional(),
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
      isActive: Joi.boolean().optional(),
    }),
  }),
};
