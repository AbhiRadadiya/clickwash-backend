const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {
  create: validator({
    body: Joi.object({
      serviceId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required(),
      addonItems: Joi.array()
        .items(Joi.string().pattern(/^[0-9a-fA-F]{24}$/))
        .optional(),
      vehicleTypeId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required(),
      vehicleBrandModelId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required(),
      date: Joi.string().required(), // You might want stricter date validation
      startTime: Joi.string().required(),
      endTime: Joi.string().required(),
      address: Joi.object({
        fullAddress: Joi.string().required(),
        lat: Joi.number().optional(),
        lng: Joi.number().optional(),
      }).required(),
      price: Joi.number().required(),
      notes: Joi.string().optional(),
    }),
  }),

  update: validator({
    body: Joi.object({
      status: Joi.string()
        .valid(
          "pending-payment",
          "payment-failed",
          "confirmed",
          "assigned",
          "ongoing",
          "completed",
          "cancelled"
        )
        .optional(),
      paymentStatus: Joi.string()
        .valid("pending", "paid", "failed", "refunded")
        .optional(),
      assignedWorker: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .optional()
        .allow(null),
      notes: Joi.string().optional(),
      date: Joi.string().optional(),
      startTime: Joi.string().optional(),
      endTime: Joi.string().optional(),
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
      status: Joi.string().optional(),
      paymentStatus: Joi.string().optional(),
      userId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .optional(),
      assignedWorker: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .optional(),
      date: Joi.string().optional(),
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
