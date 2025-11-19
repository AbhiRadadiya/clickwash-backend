const messages = require("../../json/message.json");
const DB = require("../../models");
const { ROLE } = require("../../json/enums.json");
const { response } = require("../../helpers");

/* APIS For serviceItem */
module.exports = exports = {
  /* Create serviceItem API */
  createServiceItem: async (req, res) => {
    const { title } = req.body;

    const serviceItemExists = await DB.serviceItem
      .findOne({
        title,
      })
      .lean();

    if (serviceItemExists) {
      return response.DUPLICATE_VALUE({
        res,
        message: "Service item with this title already exists",
      });
    }

    const serviceItem = await DB.serviceItem.create(req.body);
    return response.OK({
      res,
      message: "Service item created successfully",
      payload: serviceItem,
    });
  },

  /* Get serviceItem API */
  getServiceItem: async (req, res) => {
    let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 100;
    sortBy = sortBy || "createdAt";
    sortOrder = sortOrder || -1;

    // Search functionality
    if (search) {
      query.$or = [{ title: { $regex: search, $options: "i" } }];
    }

    const serviceItems = await DB.serviceItem
      .find(query)
      .sort({ [sortBy]: parseInt(sortOrder) })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const count = await DB.serviceItem.countDocuments(query);

    return response.OK({
      res,
      message: "Service items fetched successfully",
      payload: { count, data: serviceItems },
    });
  },

  /* Update serviceItem API */
  updateServiceItem: async (req, res) => {
    const serviceItemExists = await DB.serviceItem
      .findOne({
        _id: req.params._id,
      })
      .lean();

    if (!serviceItemExists) {
      return response.NOT_FOUND({
        res,
        message: "Service item not found",
      });
    }

    // Check for duplicate title if updating
    if (req.body.title) {
      const duplicate = await DB.serviceItem
        .findOne({
          _id: { $ne: req.params._id },
          title: req.body.title,
        })
        .lean();

      if (duplicate) {
        return response.DUPLICATE_VALUE({
          res,
          message: "Service item with this title already exists",
        });
      }
    }

    const updatedServiceItem = await DB.serviceItem.findByIdAndUpdate(
      req.params._id,
      req.body,
      { new: true }
    );

    return response.OK({
      res,
      message: "Service item updated successfully",
      payload: updatedServiceItem,
    });
  },

  /* Delete serviceItem API */
  deleteServiceItem: async (req, res) => {
    const serviceItemExists = await DB.serviceItem
      .findOne({
        _id: req.params._id,
      })
      .lean();

    if (!serviceItemExists) {
      return response.NOT_FOUND({
        res,
        message: "Service item not found",
      });
    }

    // Check if any services are using this service item
    const servicesCount = await DB.service.countDocuments({
      includedItems: req.params._id,
    });

    if (servicesCount > 0) {
      return response.BAD_REQUEST({
        res,
        message: `Cannot delete. ${servicesCount} service(s) are using this service item`,
      });
    }

    await DB.serviceItem.findByIdAndDelete(req.params._id);
    return response.OK({
      res,
      message: "Service item deleted successfully",
    });
  },
};
