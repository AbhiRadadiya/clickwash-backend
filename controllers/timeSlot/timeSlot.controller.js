const messages = require("../../json/message.json");
const DB = require("../../models");
const { ROLE } = require("../../json/enums.json");
const { response } = require("../../helpers");

/* APIS For timeSlot */
module.exports = exports = {
  /* Create timeSlot API */
  createTimeSlot: async (req, res) => {
    const { date, start, end } = req.body;

    // Check if time slot already exists for this date and time
    const timeSlotExists = await DB.timeSlot
      .findOne({
        date: new Date(date),
        start,
        end,
      })
      .lean();

    if (timeSlotExists) {
      return response.DUPLICATE_VALUE({
        res,
        message: "Time slot already exists for this date and time",
      });
    }

    const timeSlot = await DB.timeSlot.create(req.body);
    return response.OK({
      res,
      message: "Time slot created successfully",
      payload: timeSlot,
    });
  },

  /* Bulk create time slots API */
  bulkCreateTimeSlots: async (req, res) => {
    const { slots } = req.body;

    if (!slots || !Array.isArray(slots) || slots.length === 0) {
      return response.BAD_REQUEST({
        res,
        message: "Slots array is required",
      });
    }

    const createdSlots = [];
    const errors = [];

    for (const slot of slots) {
      try {
        const exists = await DB.timeSlot
          .findOne({
            date: new Date(slot.date),
            start: slot.start,
            end: slot.end,
          })
          .lean();

        if (!exists) {
          const created = await DB.timeSlot.create(slot);
          createdSlots.push(created);
        }
      } catch (error) {
        errors.push({ slot, error: error.message });
      }
    }

    return response.OK({
      res,
      message: `${createdSlots.length} time slots created successfully`,
      payload: {
        created: createdSlots,
        errors: errors.length > 0 ? errors : undefined,
      },
    });
  },

  /* Get timeSlot API */
  getTimeSlot: async (req, res) => {
    let {
      page,
      limit,
      sortBy,
      sortOrder,
      search,
      date,
      startDate,
      endDate,
      available,
      ...query
    } = req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 100;
    sortBy = sortBy || "date";
    sortOrder = sortOrder || 1;

    // Filter by specific date
    if (date) {
      const searchDate = new Date(date);
      query.date = {
        $gte: new Date(searchDate.setHours(0, 0, 0, 0)),
        $lte: new Date(searchDate.setHours(23, 59, 59, 999)),
      };
    }

    // Filter by date range
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    } else if (startDate) {
      query.date = { $gte: new Date(startDate) };
    } else if (endDate) {
      query.date = { $lte: new Date(endDate) };
    }

    // Filter available slots (not fully booked)
    if (available === "true" || available === true) {
      query.$expr = { $lt: ["$booked", "$capacity"] };
    }

    const timeSlots = await DB.timeSlot
      .find(query)
      .sort({ [sortBy]: parseInt(sortOrder) })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const count = await DB.timeSlot.countDocuments(query);

    return response.OK({
      res,
      message: "Time slots fetched successfully",
      payload: { count, data: timeSlots },
    });
  },

  /* Update timeSlot API */
  updateTimeSlot: async (req, res) => {
    const timeSlotExists = await DB.timeSlot
      .findOne({
        _id: req.params._id,
      })
      .lean();

    if (!timeSlotExists) {
      return response.NOT_FOUND({
        res,
        message: "Time slot not found",
      });
    }

    // Prevent reducing capacity below current bookings
    if (
      req.body.capacity !== undefined &&
      req.body.capacity < timeSlotExists.booked
    ) {
      return response.BAD_REQUEST({
        res,
        message: `Cannot set capacity below current bookings (${timeSlotExists.booked})`,
      });
    }

    const updatedTimeSlot = await DB.timeSlot.findByIdAndUpdate(
      req.params._id,
      req.body,
      { new: true }
    );

    return response.OK({
      res,
      message: "Time slot updated successfully",
      payload: updatedTimeSlot,
    });
  },

  /* Delete timeSlot API */
  deleteTimeSlot: async (req, res) => {
    const timeSlotExists = await DB.timeSlot
      .findOne({
        _id: req.params._id,
      })
      .lean();

    if (!timeSlotExists) {
      return response.NOT_FOUND({
        res,
        message: "Time slot not found",
      });
    }

    // Check if time slot has bookings
    if (timeSlotExists.booked > 0) {
      return response.BAD_REQUEST({
        res,
        message: "Cannot delete time slot with existing bookings",
      });
    }

    await DB.timeSlot.findByIdAndDelete(req.params._id);
    return response.OK({
      res,
      message: "Time slot deleted successfully",
    });
  },
};
