require("dotenv").config();

module.exports = {
  PORT: process.env.PORT || 5050,
  NODE_ENV: process.env.NODE_ENV || "development",
  PROJECT_NAME: "ClickWash",
  MONGODB_URI: process.env.MONGODB_URI || "mongodb://localhost:27017/clickwash",
  JWT_SECRET:
    process.env.JWT_SECRET || "clickwash_secret_key_2025_change_in_production",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRE || "30d",
  BASE_URL: `/api/${process.env.API_VERSION || "v1"}`,
  API_VERSION: process.env.API_VERSION || "v1",
  JSON_BODY_LIMIT: "10mb",
};
