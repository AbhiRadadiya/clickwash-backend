const messages = require("../../json/message.json");
const DB = require("../../models");
const {
  USER_TYPE: { ADMIN },
} = require("../../json/enums.json");
const { response } = require("../../helpers");
/* APIS For vehicleModal */

module.exports = exports = {
  /* Create vehicleModal API */
  createVehicleModal: async (req, res) => {
    const { name } = req.body;
    const vehicleModalExists = await DB.vehicleBrandModel
      .findOne({ name: name })
      .lean();
    if (vehicleModalExists)
      return response.DUPLICATE_VALUE({
        res,
        message: messages.VEHICLE_MODAL_ALREADY_EXISTS,
      });
    const vehicleModal = await DB.vehicleBrandModel.create(req.body);
    return response.OK({
      res,
      message: messages.VEHICLE_MODAL_CREATED_SUCCESSFULLY,
      payload: vehicleModal,
    });
  },

  /* Get vehicleModal API */
  getVehicleModal: async (req, res) => {
    let { page, limit, skip, sortBy, sortOrder, search, ...query } = req.query;
    page = parseInt(page) || 1;
    limit = parseInt(limit) || 100;
    sortBy = sortBy || "createdAt";
    sortOrder = sortOrder || -1;
    query =
      req.user?.roleId.name === ADMIN
        ? { ...query }
        : { isActive: true, ...query };
    search ? (query.$or = [{ name: { $regex: search, $options: "i" } }]) : "";
    const vehicleModals = await DB.vehicleBrandModel
      .find(query)
      .populate("vehicleTypeId", "name")
      .populate("brandId", "name")
      .sort({ [sortBy]: parseInt(sortOrder) })
      .skip((page - 1) * limit)
      .limit(limit);
    return response.OK({
      res,
      message: messages.VEHICLE_MODAL_FETCHED_SUCCESSFULLY,
      payload: {
        count: await DB.vehicleBrandModel.countDocuments(query),
        data: vehicleModals,
      },
    });
  },

  /* Update vehicleModal API*/
  updateVehicleModal: async (req, res) => {
    let vehicleModalExists = await DB.vehicleBrandModel
      .findOne({ _id: req.params._id, isActive: true })
      .lean();
    if (!vehicleModalExists)
      return response.NOT_FOUND({
        res,
        message: messages.VEHICLE_MODAL_NOT_FOUND,
      });
    await DB.vehicleBrandModel.findByIdAndUpdate(req.params._id, req.body, {
      new: true,
    });
    return response.OK({
      res,
      message: messages.VEHICLE_MODAL_UPDATED_SUCCESSFULLY,
    });
  },

  /* Delete vehicleModal API*/
  deleteVehicleModal: async (req, res) => {
    let vehicleModalExists = await DB.vehicleBrandModel
      .findOne({ _id: req.params._id })
      .lean();
    if (!vehicleModalExists)
      return response.NOT_FOUND({
        res,
        message: messages.VEHICLE_MODAL_NOT_FOUND,
      });
    await DB.vehicleBrandModel.findByIdAndDelete(req.params._id);
    return response.OK({
      res,
      message: messages.VEHICLE_MODAL_DELETED_SUCCESSFULLY,
    });
  },
};
