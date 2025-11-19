const Joi = require("joi");
const validator = require("../../helpers/validator");
const ObjectId = require('mongoose').Types.ObjectId;
module.exports = {

    create: validator({
        body: Joi.object({
            fileType: Joi.string().valid("image", "video", "document").required(),
            filePath: Joi.string().uri().required(),
        }),
    }),


    fetch: validator({
        query: Joi.object({
            page: Joi.number().default(1),
            limit: Joi.number().default(1000),
            sortBy: Joi.string(),
            sortOrder: Joi.number(),
            search: Joi.string(),

            _id: Joi.string()
                .pattern(/^[0-9a-fA-F]{24}$/)
                .message("Invalid ID")
                .custom((value, helpers) => new ObjectId(value)),

        }),
    }),

};
