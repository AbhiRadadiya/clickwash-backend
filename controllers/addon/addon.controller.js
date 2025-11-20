const messages = require("../../json/message.json");
const DB = require("../../models");
const { response } = require("../../helpers");
const {
  ENUM: { ROLE },
} = require("../../helpers/constant.helper");

/* APIS For addon */
module.exports = exports = {
  /* Create addon API */
  createAddon: async (req, res) => {
    const { name, vehicleTypeId } = req.body;

    const addonExists = await DB.addon
      .findOne({
        name,
        vehicleTypeId,
      })
      .lean();

    if (addonExists) {
      return response.DUPLICATE_VALUE({
        res,
        message: "Addon with this name already exists for this vehicle type",
      });
    }

    const addon = await DB.addon.create(req.body);
    return response.OK({
      res,
      message: "Addon created successfully",
      payload: addon,
    });
  },

  /* Get addon API */
  getAddon: async (req, res) => {
    let { page, limit, sortBy, sortOrder, search, vehicleTypeId, ...query } =
      req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 100;
    sortBy = sortBy || "createdAt";
    sortOrder = sortOrder || -1;

    // Filter inactive items for non-admin users
    if (req.user?.role?.name !== ROLE.ADMIN) {
      query.isActive = true;
    }

    // Filter by vehicle type if provided
    if (vehicleTypeId) {
      query.vehicleTypeId = vehicleTypeId;
    }

    // Search functionality
    if (search) {
      query.$or = [{ name: { $regex: search, $options: "i" } }];
    }

    const addons = await DB.addon
      .find(query)
      .populate("vehicleTypeId", "name")
      .sort({ [sortBy]: parseInt(sortOrder) })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const count = await DB.addon.countDocuments(query);

    return response.OK({
      res,
      message: "Addons fetched successfully",
      payload: { count, data: addons },
    });
  },

  /* Update addon API */
  updateAddon: async (req, res) => {
    const addonExists = await DB.addon
      .findOne({
        _id: req.params._id,
      })
      .lean();

    if (!addonExists) {
      return response.NOT_FOUND({
        res,
        message: "Addon not found",
      });
    }

    // Check for duplicate name if updating
    if (req.body.name || req.body.vehicleTypeId) {
      const duplicate = await DB.addon
        .findOne({
          _id: { $ne: req.params._id },
          name: req.body.name || addonExists.name,
          vehicleTypeId: req.body.vehicleTypeId || addonExists.vehicleTypeId,
        })
        .lean();

      if (duplicate) {
        return response.DUPLICATE_VALUE({
          res,
          message: "Addon with this name already exists for this vehicle type",
        });
      }
    }

    const updatedAddon = await DB.addon.findByIdAndUpdate(
      req.params._id,
      req.body,
      { new: true }
    );

    return response.OK({
      res,
      message: "Addon updated successfully",
      payload: updatedAddon,
    });
  },

  /* Delete addon API */
  deleteAddon: async (req, res) => {
    const addonExists = await DB.addon
      .findOne({
        _id: req.params._id,
      })
      .lean();

    if (!addonExists) {
      return response.NOT_FOUND({
        res,
        message: "Addon not found",
      });
    }

    // Check if any services are using this addon
    const servicesCount = await DB.service.countDocuments({
      addonItems: req.params._id,
    });

    if (servicesCount > 0) {
      return response.BAD_REQUEST({
        res,
        message: `Cannot delete. ${servicesCount} service(s) are using this addon`,
      });
    }

    await DB.addon.findByIdAndDelete(req.params._id);
    return response.OK({
      res,
      message: "Addon deleted successfully",
    });
  },
};
