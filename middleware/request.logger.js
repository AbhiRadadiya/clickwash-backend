const { v4: uuidv4 } = require("uuid");
const { logger, common } = require("../helpers");

module.exports = (req, res, next) => {
  res.reqReceiveTime = Date.now();
  res.reqId = uuidv4();
  res.method = req.method;
  res.originalUrl = req.originalUrl;

  logger.info(
    `[REQUEST] [ID: ${res.reqId}] [${req.method}] ${req.originalUrl}`
  );

  if (req.body && Object.keys(req.body).length > 0) {
    logger.verbose(
      `[BODY] [ID: ${res.reqId}] [${req.method}] ${
        req.originalUrl
      } [CONTENT: ${JSON.stringify(req.body)}]`
    );
  }

  next();
};
