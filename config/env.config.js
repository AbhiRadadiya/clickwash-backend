require("dotenv").config();

module.exports = {
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV,
  PROJECT_NAME: "ClickWash",
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET:
    process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRE,
  BASE_URL: `/api/${process.env.API_VERSION}`,
  API_VERSION: process.env.API_VERSION,
  JSON_BODY_LIMIT: "10mb",
};
