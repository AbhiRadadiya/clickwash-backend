const express = require("express");
require("dotenv").config();
const env = require("./config/env.config");
const app = express();

app.set("trust proxy", 1);

//* middlewares
app.use(require("cors")());
app.use(express.json({ limit: env.JSON_BODY_LIMIT }));
app.use(express.urlencoded({ extended: false }));
app.use(require("./middleware/request.logger"));

//* Health check route
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: `${env.PROJECT_NAME} API is running`,
    timestamp: new Date().toISOString(),
  });
});

//* routes
app.use(env.BASE_URL, require("./routes/index"));

//* Handle 404 routes
app.use((req, res) =>
  require("./helpers").response.NOT_FOUND({
    res,
    message: require("./helpers/constant.helper").MESSAGE.INVALID_ROUTE,
  })
);

//! This is used to handle all the errors that are thrown
app.use(require("./middleware/error.handler"));

module.exports = app;
