const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {
  create: validator({
    body: Joi.object({
      date: Joi.date().required(),
      slots: Joi.array()
        .items(
          Joi.object({
            start: Joi.string()
              .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
              .required()
              .messages({
                "string.pattern.base": "Start time must be in HH:mm format",
              }),
            end: Joi.string()
              .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
              .required()
              .messages({
                "string.pattern.base": "End time must be in HH:mm format",
              }),
            capacity: Joi.number().integer().min(1).optional().default(1),
            booked: Joi.number().integer().min(0).optional().default(0),
          })
        )
        .min(1)
        .required(),
      isActive: Joi.boolean().optional(),
    }),
  }),

  bulkCreate: validator({
    body: Joi.object({
      timeSlots: Joi.array()
        .items(
          Joi.object({
            date: Joi.date().required(),
            slots: Joi.array()
              .items(
                Joi.object({
                  start: Joi.string()
                    .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
                    .required(),
                  end: Joi.string()
                    .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
                    .required(),
                  capacity: Joi.number().integer().min(1).optional().default(1),
                  booked: Joi.number().integer().min(0).optional().default(0),
                })
              )
              .min(1)
              .required(),
            isActive: Joi.boolean().optional(),
          })
        )
        .min(1)
        .required(),
    }),
  }),

  update: validator({
    body: Joi.object({
      date: Joi.date().optional(),
      slots: Joi.array()
        .items(
          Joi.object({
            _id: Joi.string()
              .pattern(/^[0-9a-fA-F]{24}$/)
              .optional(),
            start: Joi.string()
              .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
              .required(),
            end: Joi.string()
              .pattern(/^([01]\d|2[0-3]):([0-5]\d)$/)
              .required(),
            capacity: Joi.number().integer().min(1).optional(),
            booked: Joi.number().integer().min(0).optional(),
          })
        )
        .optional(),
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
      _id: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .message("Invalid ID")
        .optional(),
      date: Joi.date().optional(),
      startDate: Joi.date().optional(),
      endDate: Joi.date().optional(),
      available: Joi.boolean().optional(),
    }),
  }),
};
