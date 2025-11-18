const Joi = require("joi");
const { validator } = require("../../helpers");

module.exports = {
  sendOTPSchema: validator({
    body: Joi.object({
      mobileNo: Joi.string().required().messages({
        "any.required": "Mobile number is required",
      }),
      role: Joi.string()
        .valid("customer", "service_provider", "admin")
        .required()
        .messages({
          "any.only": "Role must be customer, service_provider, or admin",
          "any.required": "Role is required",
        }),
    }),
  }),

  verifyOTPSchema: validator({
    body: Joi.object({
      mobileNo: Joi.string().required().messages({
        "any.required": "Mobile number is required",
      }),
      otp: Joi.string()
        .length(6)
        .pattern(/^[0-9]{6}$/)
        .required()
        .messages({
          "string.length": "OTP must be 6 digits",
          "string.pattern.base": "OTP must contain only numbers",
          "any.required": "OTP is required",
        }),
    }),
  }),

  serviceProviderLoginSchema: validator({
    body: Joi.object({
      email: Joi.string().email().required().messages({
        "string.email": "Please provide a valid email",
        "any.required": "Email is required",
      }),
      password: Joi.string().required().messages({
        "any.required": "Password is required",
      }),
    }),
  }),

  createServiceProviderSchema: validator(
    {
      body: Joi.object({
        name: Joi.string().min(2).required(),
        mobileNo: Joi.string()
          .pattern(/^[0-9]{10}$/)
          .required(),
        email: Joi.string().email().optional().allow(""),
        password: Joi.string().min(6).required(),
        vehicleInfo: Joi.object({
          vehicleNumber: Joi.string().optional(),
          vehicleType: Joi.string().valid("car", "bike", "both").optional(),
        }).optional(),
      }),
    },
    { isProtected: true }
  ),

  updateProfileSchema: validator(
    {
      body: Joi.object({
        name: Joi.string().min(2).optional(),
        mobileNo: Joi.string()
          .pattern(/^[0-9]{10}$/)
          .optional(),
        profileImage: Joi.string().uri().optional(),
        address: Joi.object({
          street: Joi.string().optional(),
          city: Joi.string().optional(),
          state: Joi.string().optional(),
          zipCode: Joi.string().optional(),
          coordinates: Joi.object({
            latitude: Joi.number().optional(),
            longitude: Joi.number().optional(),
          }).optional(),
        }).optional(),
      }),
    },
    { isProtected: true }
  ),

  changePasswordSchema: validator(
    {
      body: Joi.object({
        currentPassword: Joi.string().required(),
        newPassword: Joi.string().min(6).required(),
      }),
    },
    { isProtected: true }
  ),

  selectVehicleTypeSchema: validator(
    {
      body: Joi.object({
        vehicleType: Joi.string().valid("four_wheeler", "bike").required(),
      }),
    },
    { isProtected: true }
  ),

  selectVehicleBrandSchema: validator(
    {
      body: Joi.object({
        brandId: Joi.string()
          .pattern(/^[0-9a-fA-F]{24}$/)
          .required(),
      }),
    },
    { isProtected: true }
  ),

  selectVehicleModelSchema: validator(
    {
      body: Joi.object({
        modelId: Joi.string()
          .pattern(/^[0-9a-fA-F]{24}$/)
          .required(),
      }),
    },
    { isProtected: true }
  ),
};
