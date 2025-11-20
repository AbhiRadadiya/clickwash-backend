const messages = require("../../json/message.json");
const DB = require("../../models");
const { response } = require("../../helpers");

module.exports = exports = {
  /* Create VehicleType API */
  createVehicleType: async (req, res) => {
    const { name } = req.body;

    const vehicleTypeExists = await DB.vehicleType.findOne({ name }).lean();

    if (vehicleTypeExists) {
      return response.DUPLICATE_VALUE({
        res,
        message: "Vehicle type already exists",
      });
    }

    const vehicleType = await DB.vehicleType.create(req.body);

    return response.OK({
      res,
      message: "Vehicle type created successfully",
      payload: vehicleType,
    });
  },

  /* Get VehicleType API */
  getVehicleType: async (req, res) => {
    let { page, limit, sortBy, sortOrder, search, isActive, ...query } =
      req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 100;
    sortBy = sortBy || "createdAt";
    sortOrder = sortOrder || -1;

    if (isActive !== undefined) {
      query.isActive = isActive === "true" || isActive === true;
    }

    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    const vehicleTypes = await DB.vehicleType
      .find(query)
      .sort({ [sortBy]: parseInt(sortOrder) })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const count = await DB.vehicleType.countDocuments(query);

    return response.OK({
      res,
      message: "Vehicle types fetched successfully",
      payload: { count, data: vehicleTypes },
    });
  },

  /* Update VehicleType API */
  updateVehicleType: async (req, res) => {
    const vehicleTypeExists = await DB.vehicleType
      .findById(req.params._id)
      .lean();

    if (!vehicleTypeExists) {
      return response.NOT_FOUND({
        res,
        message: "Vehicle type not found",
      });
    }

    if (
      req.body.name &&
      (await DB.vehicleType.findOne({
        name: req.body.name,
        _id: { $ne: req.params._id },
      }))
    ) {
      return response.DUPLICATE_VALUE({
        res,
        message: "Vehicle type name already exists",
      });
    }

    const updatedVehicleType = await DB.vehicleType.findByIdAndUpdate(
      req.params._id,
      req.body,
      { new: true }
    );

    return response.OK({
      res,
      message: "Vehicle type updated successfully",
      payload: updatedVehicleType,
    });
  },

  /* Delete VehicleType API */
  deleteVehicleType: async (req, res) => {
    const vehicleTypeExists = await DB.vehicleType
      .findById(req.params._id)
      .lean();

    if (!vehicleTypeExists) {
      return response.NOT_FOUND({
        res,
        message: "Vehicle type not found",
      });
    }

    await DB.vehicleType.findByIdAndDelete(req.params._id);
    return response.OK({
      res,
      message: "Vehicle type deleted successfully",
    });
  },
};
