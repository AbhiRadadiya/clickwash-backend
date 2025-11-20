const messages = require("../../json/message.json");
const DB = require("../../models");
const { ROLE } = require("../../json/enums.json");
const { response } = require("../../helpers");

/* APIS For timeSlot */
module.exports = exports = {
  /* Create timeSlot API */
  createTimeSlot: async (req, res) => {
    const { date, slots } = req.body;
    const searchDate = new Date(date);
    searchDate.setHours(0, 0, 0, 0);

    // Check if time slot document already exists for this date
    let timeSlotDoc = await DB.timeSlot.findOne({
      date: searchDate,
    });

    if (timeSlotDoc) {
      // Check for duplicate slots within the existing document
      const newSlots = [];
      for (const slot of slots) {
        const exists = timeSlotDoc.slots.some(
          (s) => s.start === slot.start && s.end === slot.end
        );
        if (!exists) {
          newSlots.push(slot);
        }
      }

      if (newSlots.length > 0) {
        timeSlotDoc.slots.push(...newSlots);
        await timeSlotDoc.save();
      }

      return response.OK({
        res,
        message: "Time slots updated successfully",
        payload: timeSlotDoc,
      });
    } else {
      // Create new document
      const timeSlot = await DB.timeSlot.create({
        date: searchDate,
        slots,
        isActive: req.body.isActive,
      });
      return response.OK({
        res,
        message: "Time slot created successfully",
        payload: timeSlot,
      });
    }
  },

  /* Bulk create time slots API */
  bulkCreateTimeSlots: async (req, res) => {
    const { timeSlots } = req.body;

    if (!timeSlots || !Array.isArray(timeSlots) || timeSlots.length === 0) {
      return response.BAD_REQUEST({
        res,
        message: "timeSlots array is required",
      });
    }

    const results = [];

    for (const item of timeSlots) {
      const { date, slots, isActive } = item;
      const searchDate = new Date(date);
      searchDate.setHours(0, 0, 0, 0);

      let timeSlotDoc = await DB.timeSlot.findOne({ date: searchDate });

      if (timeSlotDoc) {
        const newSlots = [];
        for (const slot of slots) {
          const exists = timeSlotDoc.slots.some(
            (s) => s.start === slot.start && s.end === slot.end
          );
          if (!exists) {
            newSlots.push(slot);
          }
        }
        if (newSlots.length > 0) {
          timeSlotDoc.slots.push(...newSlots);
          await timeSlotDoc.save();
        }
        results.push(timeSlotDoc);
      } else {
        const created = await DB.timeSlot.create({
          date: searchDate,
          slots,
          isActive,
        });
        results.push(created);
      }
    }

    return response.OK({
      res,
      message: "Bulk time slots processed successfully",
      payload: results,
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
    // This is a basic filter to find documents that have AT LEAST ONE available slot
    if (available === "true" || available === true) {
      query.slots = {
        $elemMatch: {
          $expr: { $lt: ["$booked", "$capacity"] },
        },
      };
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

    // If updating slots, we might want to validate capacity vs booked for each slot
    if (req.body.slots) {
      // Logic to validate slots if needed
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

    // Check if any slot has bookings
    const hasBookings = timeSlotExists.slots.some((slot) => slot.booked > 0);
    if (hasBookings) {
      return response.BAD_REQUEST({
        res,
        message: "Cannot delete time slot document with existing bookings",
      });
    }

    await DB.timeSlot.findByIdAndDelete(req.params._id);
    return response.OK({
      res,
      message: "Time slot deleted successfully",
    });
  },
};
