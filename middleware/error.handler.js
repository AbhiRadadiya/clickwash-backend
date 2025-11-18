const { logger } = require("../helpers");
const { response } = require("../helpers");

module.exports = (err, req, res, next) => {
  logger.error(`✘  ERROR: ${err.message}\n${err.stack}`);

  // Mongoose bad ObjectId
  if (err.name === "CastError") {
    return response.BAD_REQUEST({
      res,
      message: "Resource not found",
    });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return response.DUPLICATE_VALUE({
      res,
      message: `${
        field.charAt(0).toUpperCase() + field.slice(1)
      } already exists`,
    });
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((val) => val.message);
    return response.VALIDATION_ERROR({
      res,
      message: errors[0] || "Validation error",
    });
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return response.UNAUTHORIZED({
      res,
      message: "Invalid token",
    });
  }

  if (err.name === "TokenExpiredError") {
    return response.UNAUTHORIZED({
      res,
      message: "Token expired",
    });
  }

  // Default error
  return response.INTERNAL_SERVER_ERROR({
    res,
    message: err.message || "Internal server error",
  });
};
