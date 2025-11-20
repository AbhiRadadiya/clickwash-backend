const messages = require("../../json/message.json");
const DB = require("../../models");
const {
  USER_TYPE: { ADMIN },
} = require("../../json/enums.json");
const { response } = require("../../helpers");
/* APIS For vehicleBrand */
module.exports = exports = {
  /* Create vehicleBrand API */
  createVehicleBrand: async (req, res) => {
    const { name } = req.body;
    const vehicleBrandExists = await DB.vehicleBrand
      .findOne({ name: name })
      .lean();
    if (vehicleBrandExists)
      return response.DUPLICATE_VALUE({
        res,
        message: messages.VEHICLE_BRAND_ALREADY_EXISTS,
      });
    const vehicleBrand = await DB.vehicleBrand.create(req.body);
    return response.OK({
      res,
      message: messages.VEHICLE_BRAND_CREATED_SUCCESSFULLY,
      payload: vehicleBrand,
    });
  },

  /* Get vehicleBrand API */
  getVehicleBrand: async (req, res) => {
    let { page, limit, skip, sortBy, sortOrder, search, vehicleTypeId, ...query } = req.query;
    console.log("vehicleId", vehicleTypeId);
    
    page = parseInt(page) || 1;
    limit = parseInt(limit) || 100;
    sortBy = sortBy || "createdAt";
    sortOrder = sortOrder || -1;
    query =
      req.user?.roleId.name === ADMIN
        ? { ...query }
        : { isActive: true, ...query };
    vehicleTypeId ? (query.vehicleTypeId = vehicleTypeId) : "";
    search ? (query.$or = [{ name: { $regex: search, $options: "i" } }]) : "";
    const vehicleBrands = await DB.vehicleBrand
      .find(query)
      .populate("vehicleTypeId", "name")
      .sort({ [sortBy]: parseInt(sortOrder) })
      .skip((page - 1) * limit)
      .limit(limit);
    return response.OK({
      res,
      message: messages.VEHICLE_BRAND_FETCHED_SUCCESSFULLY,
      payload: {
        count: await DB.vehicleBrand.countDocuments(query),
        data: vehicleBrands,
      },
    });
  },

  /* Update vehicleBrand API*/
  updateVehicleBrand: async (req, res) => {
    const vehicleBrandExists = await DB.vehicleBrand
      .findOne({ _id: req.params._id, isActive: true })
      .lean();
    if (!vehicleBrandExists)
      return response.NOT_FOUND({
        res,
        message: messages.VEHICLE_BRAND_NOT_FOUND,
      });
    await DB.vehicleBrand.findByIdAndUpdate(req.params._id, req.body, {
      new: true,
    });
    return response.OK({
      res,
      message: messages.VEHICLE_BRAND_UPDATED_SUCCESSFULLY,
    });
  },

  /* Delete vehicleBrand API*/
  deleteVehicleBrand: async (req, res) => {
    const vehicleBrandExists = await DB.vehicleBrand
      .findOne({ _id: req.params._id })
      .lean();
    if (!vehicleBrandExists)
      return response.NOT_FOUND({
        res,
        message: messages.VEHICLE_BRAND_NOT_FOUND,
      });

    // delete many brand models associated with this brand
    await DB.vehicleBrandModel.deleteMany({ brandId: req.params._id });
    await DB.vehicleBrand.findByIdAndDelete(req.params._id);
    return response.OK({
      res,
      message: messages.VEHICLE_BRAND_DELETED_SUCCESSFULLY,
    });
  },
};
