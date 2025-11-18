const express = require("express");
const router = express.Router();
const {
  BOOKING: { VALIDATOR, APIS },
} = require("../controllers");
const { protect } = require("../middleware/auth");

router.post("/", VALIDATOR.createBookingSchema, APIS.createBooking);
router.get("/", protect, APIS.getBookings);
router.get("/stats", protect, APIS.getBookingStats);
router.get("/:id", protect, APIS.getBooking);
router.put(
  "/:id/status",
  VALIDATOR.updateBookingStatusSchema,
  APIS.updateBookingStatus
);
router.put(
  "/:id/assign",
  VALIDATOR.assignServiceProviderSchema,
  APIS.assignServiceProvider
);
router.put("/:id/cancel", VALIDATOR.cancelBookingSchema, APIS.cancelBooking);
router.put("/:id/rating", VALIDATOR.addRatingSchema, APIS.addRating);

module.exports = router;
