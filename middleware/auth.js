const DB = require("../models");
const { response, logger } = require("../helpers");
const {
  MESSAGE,
  ENUM: { ROLE },
} = require("../helpers/constant.helper");
const jwt = require("jsonwebtoken");
const env = require("../config/env.config");

module.exports = {
  auth: ({ isTokenRequired = true, usersAllowed = [] } = {}) => {
    return async (req, res, next) => {
      const token = req.header("x-auth-token");

      //* conditions for token
      if (isTokenRequired && !token) {
        return response.BAD_REQUEST({ res, message: MESSAGE.TOKEN_REQUIRED });
      }

      if (!isTokenRequired && !token) return next();

      let user;
      try {
        let decoded = jwt.verify(token, env.JWT_SECRET);
        logger.info(
          `[DECODED] [ID: ${res.reqId}] [${res.method}] ${
            res.originalUrl
          } [CONTENT: ${JSON.stringify(decoded)}]`
        );

        user = await DB.user
          .findOne({ _id: decoded?._id, isActive: true })
          .select("-password")
          .populate("role", "name")
          .lean();

        if (!user) {
          return response.UNAUTHORIZED({
            res,
            message: MESSAGE.INVALID_TOKEN,
          });
        }
      } catch (error) {
        logger.error(`✘  AUTH ERROR: ${error}`);
        return response.UNAUTHORIZED({
          res,
          message: MESSAGE.INVALID_TOKEN,
        });
      }

      req.user = user;

      if (usersAllowed.length) {
        if (user.role?.name === ROLE.ADMIN) return next();
        if (usersAllowed.includes("*")) return next();
        if (usersAllowed.includes(user.role?.name)) return next();

        return response.UNAUTHORIZED({
          res,
          message: MESSAGE.UNAUTHORIZED,
        });
      } else {
        if (user.role?.name === ROLE.ADMIN) return next();
        return response.UNAUTHORIZED({
          res,
          message: MESSAGE.UNAUTHORIZED,
        });
      }
    };
  },

  // Simplified protect middleware for backward compatibility
  protect: async (req, res, next) => {
    const token =
      req.header("x-auth-token") ||
      req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      return response.UNAUTHORIZED({ res, message: MESSAGE.TOKEN_REQUIRED });
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);

      const user = await DB.user
        .findOne({ _id: decoded._id, isActive: true })
        .select("-password")
        .lean();

      if (!user) {
        return response.UNAUTHORIZED({ res, message: MESSAGE.USER_NOT_FOUND });
      }

      req.user = { id: user._id, ...user };
      next();
    } catch (error) {
      logger.error(`✘  AUTH ERROR: ${error}`);
      return response.UNAUTHORIZED({ res, message: MESSAGE.INVALID_TOKEN });
    }
  },
};
