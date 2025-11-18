const mongoose = require("mongoose");
const env = require("./env.config");
const { logger } = require("../helpers");

const connectDB = mongoose
  .connect(env.MONGODB_URI)
  .then(() => {
    logger.info(`✔ DATABASE CONNECTED: ${env.MONGODB_URI}`);
  })
  .catch((error) => {
    logger.error(`✘ DATABASE CONNECTION FAILED: ${error.message}`);
    throw error;
  });

module.exports = connectDB;
