require("express-async-errors");
const express = require("express");
require("dotenv").config();
const env = require("./config/env.config");
const app = express();

app.set('trust proxy', 1);

//* middlewares
app.use(require('./middleware/request.logger'));
// app.use(require('./middleware/rateLimit.middleware'));  // Rate limit middleware
app.use(require('cors')());
app.use(express.json({ limit: env.JSON_BODY_LIMIT }));
app.use(express.urlencoded({ extended: false }));

//* routes
app.use(env.BASE_URL, require('./routes/index'));
app.use((req, res) =>
    require('./helpers').response.NOT_FOUND({ res, message: require('./helpers/constant.helper').MESSAGE.INVALID_ROUTE })
)
//! This is used to handle all the errors that are thrown
app.use(require('./middleware/error.handler'));
module.exports = app;