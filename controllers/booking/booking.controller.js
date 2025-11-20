const messages = require("../../json/message.json");
const DB = require("../../models");
const { response } = require("../../helpers");
const { ROLE } = require("../../json/enums.json");

module.exports = exports = {
  /* Create Booking API */
  createBooking: async (req, res) => {
    // Assuming userId comes from the authenticated user
    const userId = req.user._id;

    const bookingData = {
      ...req.body,
      userId,
    };

    const booking = await DB.booking.create(bookingData);

    return response.OK({
      res,
      message: "Booking created successfully",
      payload: booking,
    });
  },

  /* Get Booking API */
  getBooking: async (req, res) => {
    let {
      page,
      limit,
      sortBy,
      sortOrder,
      search,
      status,
      paymentStatus,
      userId,
      assignedWorker,
      date,
      ...query
    } = req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 100;
    sortBy = sortBy || "createdAt";
    sortOrder = sortOrder || -1;

    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (date) query.date = date;

    // Role-based filtering
    if (req.user.roleId.name === ROLE.USER) {
      query.userId = req.user._id;
    } else if (req.user.roleId.name === ROLE.SERVICE_PROVIDER) {
      // Assuming 'WORKER' role exists
      query.assignedWorker = req.user._id;
    } else {
      // Admin can filter by userId or assignedWorker
      if (userId) query.userId = userId;
      if (assignedWorker) query.assignedWorker = assignedWorker;
    }

    const bookings = await DB.booking
      .find(query)
      .populate("userId", "firstName lastName mobileNo")
      .populate("serviceId", "title price")
      .populate("addonItems", "name price")
      .populate("vehicleBrandModelId", "name")
      .populate("assignedWorker", "firstName lastName mobileNo")
      .sort({ [sortBy]: parseInt(sortOrder) })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const count = await DB.booking.countDocuments(query);

    return response.OK({
      res,
      message: "Bookings fetched successfully",
      payload: { count, data: bookings },
    });
  },

  /* Update Booking API */
  updateBooking: async (req, res) => {
    const bookingExists = await DB.booking.findById(req.params._id).lean();

    if (!bookingExists) {
      return response.NOT_FOUND({
        res,
        message: "Booking not found",
      });
    }

    // Add logic here if certain updates are restricted based on role or status
    // For example, a user might only be able to cancel a booking if it's pending

    const updatedBooking = await DB.booking.findByIdAndUpdate(
      req.params._id,
      req.body,
      { new: true }
    );

    return response.OK({
      res,
      message: "Booking updated successfully",
      payload: updatedBooking,
    });
  },

  /* Delete Booking API */
  deleteBooking: async (req, res) => {
    const bookingExists = await DB.booking.findById(req.params._id).lean();

    if (!bookingExists) {
      return response.NOT_FOUND({
        res,
        message: "Booking not found",
      });
    }

    await DB.booking.findByIdAndDelete(req.params._id);
    return response.OK({
      res,
      message: "Booking deleted successfully",
    });
  },
};
