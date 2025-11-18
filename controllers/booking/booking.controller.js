const {
  response,
  logger,
  asyncHandler,
  constants: {
    ENUM: { ROLE },
  },
} = require("../../helpers");
const DB = require("../../models");
const messages = require("../../json/message.json");

module.exports = exports = {
  createBooking: asyncHandler(async (req, res) => {
    const {
      service: serviceId,
      vehicleType,
      vehicleDetails,
      scheduledDate,
      scheduledTime,
      address,
      notes,
    } = req.body;

    // Get service and calculate price
    const service = await DB.service.findById(serviceId);

    if (!service) {
      return response.NOT_FOUND({ res, message: messages.SERVICE_NOT_FOUND });
    }

    if (!service.isActive) {
      return response.BAD_REQUEST({
        res,
        message: messages.SERVICE_NOT_AVAILABLE,
      });
    }

    const price =
      vehicleType === "car" ? service.price.car : service.price.bike;

    // Create booking
    const booking = await DB.booking.create({
      customer: req.user._id,
      service: serviceId,
      vehicleType,
      vehicleDetails,
      scheduledDate,
      scheduledTime,
      address,
      notes,
      price,
    });

    const populatedBooking = await DB.booking
      .findById(booking._id)
      .populate("customer", "name email mobileNo")
      .populate("service", "name description duration");

    return response.OK({
      res,
      message: messages.BOOKING_CREATED_SUCCESSFULLY,
      payload: populatedBooking,
    });
  }),

  getBookings: asyncHandler(async (req, res) => {
    let { page = 1, limit = 10, status, startDate, endDate } = req.query;

    page = parseInt(page);
    limit = parseInt(limit);

    let query = {};

    // Role-based filtering
    const userRole = req.user.role?.name;
    if (userRole === ROLE.CUSTOMER) {
      query.customer = req.user._id;
    } else if (userRole === ROLE.SERVICE_PROVIDER) {
      query.serviceProvider = req.user._id;
    }

    // Status filter
    if (status) {
      query.status = status;
    }

    // Date range filter
    if (startDate && endDate) {
      query.scheduledDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const bookings = await DB.booking
      .find(query)
      .populate("customer", "name email mobileNo profileImage")
      .populate("serviceProvider", "name email mobileNo profileImage rating")
      .populate("service", "name description duration price")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(limit);

    const count = await DB.booking.countDocuments(query);

    return response.OK({
      res,
      message: messages.BOOKING_FETCHED_SUCCESSFULLY,
      payload: {
        count,
        data: bookings,
      },
    });
  }),

  getBooking: asyncHandler(async (req, res) => {
    const booking = await DB.booking
      .findById(req.params.id)
      .populate("customer", "name email mobileNo profileImage address")
      .populate(
        "serviceProvider",
        "name email mobileNo profileImage rating vehicleInfo"
      )
      .populate("service", "name description duration price features");

    if (!booking) {
      return response.NOT_FOUND({ res, message: messages.BOOKING_NOT_FOUND });
    }

    // Check authorization
    const userRole = req.user.role?.name;
    if (
      userRole !== ROLE.ADMIN &&
      booking.customer._id.toString() !== req.user._id.toString() &&
      (!booking.serviceProvider ||
        booking.serviceProvider._id.toString() !== req.user._id.toString())
    ) {
      return response.UNAUTHORIZED({
        res,
        message: messages.UNAUTHORIZED,
      });
    }

    return response.OK({
      res,
      message: messages.BOOKING_FETCHED_SUCCESSFULLY,
      payload: booking,
    });
  }),

  updateBookingStatus: asyncHandler(async (req, res) => {
    const { status } = req.body;

    const booking = await DB.booking.findById(req.params.id);

    if (!booking) {
      return response.NOT_FOUND({ res, message: messages.BOOKING_NOT_FOUND });
    }

    // Check authorization
    const userRole = req.user.role?.name;
    if (
      userRole !== ROLE.ADMIN &&
      (!booking.serviceProvider ||
        booking.serviceProvider.toString() !== req.user._id.toString())
    ) {
      return response.UNAUTHORIZED({
        res,
        message: messages.UNAUTHORIZED,
      });
    }

    booking.status = status;
    await booking.save();

    const updatedBooking = await DB.booking
      .findById(booking._id)
      .populate("customer", "name email mobileNo")
      .populate("serviceProvider", "name email mobileNo")
      .populate("service", "name");

    return response.OK({
      res,
      message: messages.BOOKING_UPDATED_SUCCESSFULLY,
      payload: updatedBooking,
    });
  }),

  assignServiceProvider: asyncHandler(async (req, res) => {
    const { serviceProviderId } = req.body;

    const booking = await DB.booking.findById(req.params.id);

    if (!booking) {
      return response.NOT_FOUND({ res, message: messages.BOOKING_NOT_FOUND });
    }

    // Verify service provider exists and is active
    const serviceProviderRole = await DB.role.findOne({
      name: ROLE.SERVICE_PROVIDER,
    });
    const serviceProvider = await DB.user.findOne({
      _id: serviceProviderId,
      role: serviceProviderRole._id,
      isActive: true,
      isVerified: true,
    });

    if (!serviceProvider) {
      return response.NOT_FOUND({
        res,
        message: messages.SERVICE_PROVIDER_NOT_FOUND,
      });
    }

    booking.serviceProvider = serviceProviderId;
    booking.status = "assigned";
    await booking.save();

    const updatedBooking = await DB.booking
      .findById(booking._id)
      .populate("customer", "name email mobileNo")
      .populate("serviceProvider", "name email mobileNo rating")
      .populate("service", "name");

    return response.OK({
      res,
      message: messages.BOOKING_UPDATED_SUCCESSFULLY,
      payload: updatedBooking,
    });
  }),

  cancelBooking: asyncHandler(async (req, res) => {
    const { reason } = req.body;

    const booking = await DB.booking.findById(req.params.id);

    if (!booking) {
      return response.NOT_FOUND({ res, message: messages.BOOKING_NOT_FOUND });
    }

    // Check authorization
    const userRole = req.user.role?.name;
    if (
      userRole !== ROLE.ADMIN &&
      booking.customer.toString() !== req.user._id.toString()
    ) {
      return response.UNAUTHORIZED({
        res,
        message: messages.UNAUTHORIZED,
      });
    }

    if (["completed", "cancelled"].includes(booking.status)) {
      return response.BAD_REQUEST({
        res,
        message: messages.BOOKING_CANNOT_CANCEL,
      });
    }

    booking.status = "cancelled";
    booking.cancellationReason = reason || "Cancelled by customer";
    await booking.save();

    return response.OK({
      res,
      message: messages.BOOKING_CANCELLED_SUCCESSFULLY,
      payload: booking,
    });
  }),

  addRating: asyncHandler(async (req, res) => {
    const { rating, review } = req.body;

    const booking = await DB.booking.findById(req.params.id);

    if (!booking) {
      return response.NOT_FOUND({ res, message: messages.BOOKING_NOT_FOUND });
    }

    // Check authorization
    if (booking.customer.toString() !== req.user._id.toString()) {
      return response.UNAUTHORIZED({
        res,
        message: messages.UNAUTHORIZED,
      });
    }

    if (booking.status !== "completed") {
      return response.BAD_REQUEST({
        res,
        message: messages.BOOKING_MUST_BE_COMPLETED,
      });
    }

    if (booking.rating) {
      return response.BAD_REQUEST({
        res,
        message: messages.BOOKING_ALREADY_RATED,
      });
    }

    booking.rating = rating;
    booking.review = review;
    await booking.save();

    // Update service provider rating
    if (booking.serviceProvider) {
      const serviceProvider = await DB.user.findById(booking.serviceProvider);
      const totalRating =
        serviceProvider.rating.average * serviceProvider.rating.count + rating;
      serviceProvider.rating.count += 1;
      serviceProvider.rating.average =
        totalRating / serviceProvider.rating.count;
      await serviceProvider.save();
    }

    return response.OK({
      res,
      message: "Rating added successfully",
      payload: booking,
    });
  }),

  getBookingStats: asyncHandler(async (req, res) => {
    let query = {};

    const userRole = req.user.role?.name;
    if (userRole === ROLE.CUSTOMER) {
      query.customer = req.user._id;
    } else if (userRole === ROLE.SERVICE_PROVIDER) {
      query.serviceProvider = req.user._id;
    }

    const stats = await DB.booking.aggregate([
      { $match: query },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalRevenue: { $sum: "$price" },
        },
      },
    ]);

    const totalBookings = await DB.booking.countDocuments(query);
    const completedBookings = await DB.booking.countDocuments({
      ...query,
      status: "completed",
    });
    const totalRevenue = await DB.booking.aggregate([
      { $match: { ...query, paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$price" } } },
    ]);

    return response.OK({
      res,
      message: messages.SUCCESS,
      payload: {
        totalBookings,
        completedBookings,
        totalRevenue: totalRevenue[0]?.total || 0,
        statusBreakdown: stats,
      },
    });
  }),
};
