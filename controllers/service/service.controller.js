const { response, logger, asyncHandler } = require("../../helpers");
const DB = require("../../models");
const messages = require("../../json/message.json");

module.exports = exports = {
  getServices: asyncHandler(async (req, res) => {
    let { vehicleType, category } = req.query;

    let query = { isActive: true };

    // Filter by vehicle type
    if (vehicleType) {
      query.$or = [{ vehicleType: vehicleType }, { vehicleType: "both" }];
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    const services = await DB.service.find(query).sort("name");

    return response.OK({
      res,
      message: messages.SERVICE_FETCHED_SUCCESSFULLY,
      payload: {
        count: services.length,
        data: services,
      },
    });
  }),

  getService: asyncHandler(async (req, res) => {
    const service = await DB.service.findById(req.params.id);

    if (!service) {
      return response.NOT_FOUND({ res, message: messages.SERVICE_NOT_FOUND });
    }

    return response.OK({
      res,
      message: messages.SERVICE_FETCHED_SUCCESSFULLY,
      payload: service,
    });
  }),

  createService: asyncHandler(async (req, res) => {
    const service = await DB.service.create(req.body);

    return response.OK({
      res,
      message: messages.SERVICE_CREATED_SUCCESSFULLY,
      payload: service,
    });
  }),

  updateService: asyncHandler(async (req, res) => {
    let service = await DB.service.findById(req.params.id);

    if (!service) {
      return response.NOT_FOUND({ res, message: messages.SERVICE_NOT_FOUND });
    }

    service = await DB.service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    return response.OK({
      res,
      message: messages.SERVICE_UPDATED_SUCCESSFULLY,
      payload: service,
    });
  }),

  deleteService: asyncHandler(async (req, res) => {
    const service = await DB.service.findById(req.params.id);

    if (!service) {
      return response.NOT_FOUND({ res, message: messages.SERVICE_NOT_FOUND });
    }

    // Soft delete by setting isActive to false
    service.isActive = false;
    await service.save();

    return response.OK({
      res,
      message: messages.SERVICE_DELETED_SUCCESSFULLY,
      payload: {},
    });
  }),
};
