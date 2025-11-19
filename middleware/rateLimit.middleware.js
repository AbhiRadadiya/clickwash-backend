const setRateLimit = require("express-rate-limit");

// Helper functions
const convertMsToMinutes = (ms) => Math.floor(ms / 1000 / 60);
const convertMinutesToMs = (minutes) => minutes * 60 * 1000;

// Rate limit settings
const maximumRequests = 50;
const maximumRequestsTime = convertMinutesToMs(1);

// Rate limit middleware
const rateLimitMiddleware = setRateLimit({
    windowMs: maximumRequestsTime,
    max: maximumRequests,
    message: {
        success: false, message: `You have exceeded the ${maximumRequests} requests in ${convertMsToMinutes(maximumRequestsTime)} minutes limit!`
    },
    headers: true,
});

module.exports = rateLimitMiddleware;