const Joi = require("joi");
const validator = require("../../middleware/validator");
const ObjectId = require("mongoose").Types.ObjectId;
const { VEHICLE_TYPE } = require("../../json/enums.json");

module.exports = {
  create: validator({
    body: Joi.object({
      name: Joi.string().required(),
      image: Joi.string().optional(),
      brandId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .message("Invalid Brand ID")
        .required(),
      vehicleType: Joi.string()
        .valid(VEHICLE_TYPE.CAR, VEHICLE_TYPE.BIKE)
        .required(),
    }),
  }),
  update: validator({
    body: Joi.object({
      name: Joi.string(),
      image: Joi.string().optional(),
      brandId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .message("Invalid Brand ID"),
      vehicleType: Joi.string().valid(VEHICLE_TYPE.CAR, VEHICLE_TYPE.BIKE),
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
      page: Joi.number().default(1),
      limit: Joi.number().default(100),
      sortBy: Joi.string(),
      sortOrder: Joi.number(),
      search: Joi.string(),
      _id: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .message("Invalid ID")
        .custom((value, helpers) => new ObjectId(value)),
      brandId: Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .message("Invalid Brand ID")
        .custom((value, helpers) => new ObjectId(value)),
    }),
  }),
};
