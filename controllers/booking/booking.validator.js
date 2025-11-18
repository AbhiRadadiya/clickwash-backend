const Joi = require("joi");
const { validator } = require("../../helpers");

module.exports = {
  createBookingSchema: validator(
    {
      body: Joi.object({
        service: Joi.string()
          .pattern(/^[0-9a-fA-F]{24}$/)
          .required()
          .messages({
            "string.pattern.base": "Invalid service ID",
            "any.required": "Service is required",
          }),
        vehicleType: Joi.string().valid("car", "bike").required().messages({
          "any.only": "Vehicle type must be either car or bike",
          "any.required": "Vehicle type is required",
        }),
        vehicleDetails: Joi.object({
          brand: Joi.string().required().messages({
            "any.required": "Vehicle brand is required",
          }),
          model: Joi.string().required().messages({
            "any.required": "Vehicle model is required",
          }),
          number: Joi.string().required().messages({
            "any.required": "Vehicle number is required",
          }),
        }).required(),
        scheduledDate: Joi.date().iso().required().messages({
          "date.format": "Invalid date format",
          "any.required": "Scheduled date is required",
        }),
        scheduledTime: Joi.string().required().messages({
          "any.required": "Scheduled time is required",
        }),
        address: Joi.object({
          street: Joi.string().required().messages({
            "any.required": "Street address is required",
          }),
          city: Joi.string().required().messages({
            "any.required": "City is required",
          }),
          state: Joi.string().required().messages({
            "any.required": "State is required",
          }),
          zipCode: Joi.string().required().messages({
            "any.required": "Zip code is required",
          }),
        }).required(),
        notes: Joi.string().optional().allow(""),
      }),
    },
    { isProtected: true }
  ),

  updateBookingStatusSchema: validator(
    {
      body: Joi.object({
        status: Joi.string()
          .valid(
            "pending",
            "confirmed",
            "assigned",
            "in_progress",
            "completed",
            "cancelled"
          )
          .required()
          .messages({
            "any.only": "Invalid status",
            "any.required": "Status is required",
          }),
      }),
    },
    { isProtected: true }
  ),

  assignServiceProviderSchema: validator(
    {
      body: Joi.object({
        serviceProviderId: Joi.string()
          .pattern(/^[0-9a-fA-F]{24}$/)
          .required()
          .messages({
            "string.pattern.base": "Invalid service provider ID",
            "any.required": "Service provider ID is required",
          }),
      }),
    },
    { isProtected: true }
  ),

  cancelBookingSchema: validator(
    {
      body: Joi.object({
        reason: Joi.string().optional().allow(""),
      }),
    },
    { isProtected: true }
  ),

  addRatingSchema: validator(
    {
      body: Joi.object({
        rating: Joi.number().integer().min(1).max(5).required().messages({
          "number.min": "Rating must be between 1 and 5",
          "number.max": "Rating must be between 1 and 5",
          "any.required": "Rating is required",
        }),
        review: Joi.string().max(500).optional().allow("").messages({
          "string.max": "Review must not exceed 500 characters",
        }),
      }),
    },
    { isProtected: true }
  ),
};
