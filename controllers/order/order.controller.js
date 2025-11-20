const messages = require("../../json/message.json");
const DB = require("../../models");
const { response } = require("../../helpers");
const { ROLE } = require("../../json/enums.json");

module.exports = exports = {
  /* Create Order API */
  createOrder: async (req, res) => {
    const userId = req.user._id;

    // Verify booking exists and belongs to user (unless admin)
    const booking = await DB.booking.findById(req.body.bookingId);
    if (!booking) {
      return response.NOT_FOUND({
        res,
        message: "Booking not found",
      });
    }

    if (
      req.user.roleId.name !== ROLE.ADMIN &&
      booking.userId.toString() !== userId.toString()
    ) {
      return response.BAD_REQUEST({
        res,
        message: "Unauthorized to create order for this booking",
      });
    }

    const orderData = {
      ...req.body,
      userId: userId,
    };

    // Here you might want to integrate with the actual payment provider (e.g., Razorpay)
    // to generate the providerOrderId before saving to DB.
    // For now, we just save the order request.

    const order = await DB.order.create(orderData);

    return response.OK({
      res,
      message: "Order created successfully",
      payload: order,
    });
  },

  /* Get Order API */
  getOrder: async (req, res) => {
    let {
      page,
      limit,
      sortBy,
      sortOrder,
      bookingId,
      userId,
      status,
      ...query
    } = req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 100;
    sortBy = sortBy || "createdAt";
    sortOrder = sortOrder || -1;

    if (status) query.status = status;
    if (bookingId) query.bookingId = bookingId;

    // Role-based filtering
    if (req.user.roleId.name === ROLE.USER) {
      query.userId = req.user._id;
    } else {
      if (userId) query.userId = userId;
    }

    const orders = await DB.order
      .find(query)
      .populate("bookingId")
      .populate("userId", "firstName lastName mobileNo")
      .sort({ [sortBy]: parseInt(sortOrder) })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const count = await DB.order.countDocuments(query);

    return response.OK({
      res,
      message: "Orders fetched successfully",
      payload: { count, data: orders },
    });
  },

  /* Update Order API */
  updateOrder: async (req, res) => {
    const orderExists = await DB.order.findById(req.params._id).lean();

    if (!orderExists) {
      return response.NOT_FOUND({
        res,
        message: "Order not found",
      });
    }

    const updatedOrder = await DB.order.findByIdAndUpdate(
      req.params._id,
      req.body,
      { new: true }
    );

    // If payment is successful, you might want to update the booking status as well
    if (req.body.status === "paid") {
      await DB.booking.findByIdAndUpdate(updatedOrder.bookingId, {
        paymentStatus: "paid",
        status: "confirmed", // or whatever the next status is
      });
    }

    return response.OK({
      res,
      message: "Order updated successfully",
      payload: updatedOrder,
    });
  },
};
