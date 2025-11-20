const Joi = require("joi");
const validator = require("../../middleware/validator");

module.exports = {
  create: validator({
    body: Joi.object({
      bookingId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required(),
      amount: Joi.number().required(),
      currency: Joi.string().default("INR"),
      provider: Joi.string()
        .valid("razorpay", "stripe", "paytm")
        .default("razorpay"),
    }),
  }),

  update: validator({
    body: Joi.object({
      providerOrderId: Joi.string().optional(),
      providerPaymentId: Joi.string().optional(),
      providerSignature: Joi.string().optional(),
      status: Joi.string()
        .valid("created", "processing", "paid", "failed")
        .optional(),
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
      bookingId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .optional(),
      userId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .optional(),
      status: Joi.string().optional(),
    }),
  }),
};
