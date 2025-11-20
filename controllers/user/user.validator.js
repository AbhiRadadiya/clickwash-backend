const Joi = require("joi");
const ObjectId = require("mongoose").Types.ObjectId;
const validator = require("../../middleware/validator");
const { ROLE_FOR_SIGNUP } = require("../../json/enums.json");

module.exports = {
  signup: validator({
    body: Joi.object({
      firstName: Joi.string().required(),
      lastName: Joi.string().required(),
      password: Joi.string().required(),
      mobileNo: Joi.string()
        .length(10)
        .pattern(/^[0-9]+$/)
        .required(),
      role: Joi.string()
        .valid(...Object.values(ROLE_FOR_SIGNUP))
        .required(),
      city: Joi.string(),
      state: Joi.string(),
    }),
  }),

  signIn: validator({
    body: Joi.object({
      mobileNo: Joi.string()
        .length(10)
        .pattern(/^[0-9]+$/)
        .required(),
      password: Joi.string().required(),
    }),
  }),

  sendOtp: validator({
    body: Joi.object({
      mobileNo: Joi.string()
        .length(10)
        .pattern(/^[0-9]+$/)
        .required(),
    }),
  }),

  mobileNoChecker: validator({
    body: Joi.object({
      mobileNo: Joi.string()
        .length(10)
        .pattern(/^[0-9]+$/)
        .required(),
    }),
  }),

  forgot: validator({
    body: Joi.object({
      userName: Joi.string().trim(),
      mobileNo: Joi.string()
        .length(10)
        .pattern(/^[0-9]+$/),
    }),
  }),

  verifyOtp: validator({
    body: Joi.object({
      mobileNo: Joi.string()
        .length(10)
        .pattern(/^[0-9]+$/),
      otp: Joi.string().required(),
    }),
  }),

  resetForgotPassword: validator({
    body: Joi.object({
      password: Joi.string().required(),
    }),
  }),
  setForgotPasswordRequest: validator({
    body: Joi.object({
      // userName: Joi.string().trim(),
      mobileNo: Joi.string()
        .length(10)
        .pattern(/^[0-9]+$/)
        .required(),
    }),
  }),

  changePassword: validator({
    body: Joi.object({
      oldPassword: Joi.string().required(),
      newPassword: Joi.string().required(),
    }),
  }),

  logout: validator({
    body: Joi.object({
      userName: Joi.string().trim().required(),
    }),
  }),

  update: validator({
    body: Joi.object({
      firstName: Joi.string().optional(),
      lastName: Joi.string().optional(),
      city: Joi.string().optional(),
      state: Joi.string().optional(),
      isActive: Joi.boolean().optional(),
      vehicles: Joi.array()
        .items(
          Joi.object({
            vehicleTypeId: Joi.string().required(),
            brandId: Joi.string().required(),
            modalId: Joi.string().required(),
          })
        )
        .optional(),
    }),
    params: Joi.object({
      _id: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required(),
    }),
  }),

  toggleActive: validator({
    params: Joi.object({
      _id: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .message("Invalid ID")
        .required(),
    }),
  }),

  fetch: validator({
    query: Joi.object({
      page: Joi.number().default(1),
      limit: Joi.number().default(1000),
      sortBy: Joi.string().default("createdAt"),
      sortOrder: Joi.string().valid("1", "-1").default("-1"),
      search: Joi.string(),
      isAll: Joi.boolean(),

      _id: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .message("Invalid ID")
        .custom((value, helpers) => new ObjectId(value)),
      mobileNo: Joi.string()
        .length(10)
        .pattern(/^[0-9]+$/),
      userName: Joi.string().trim(),
    }),
  }),

  saveUserVehicle: validator({
    body: Joi.object({
      vehicleTypeId: Joi.string().required(),
      brandId: Joi.string().required(),
      modelId: Joi.string().required(),
    }),
  }),
};
