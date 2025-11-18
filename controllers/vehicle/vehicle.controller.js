const { response, logger, asyncHandler } = require("../../helpers");
const DB = require("../../models");

module.exports = exports = {
  // Get all vehicle brands by type
  getVehicleBrands: asyncHandler(async (req, res) => {
    try {
      const { vehicleType } = req.query;

      const brands = await DB.vehicleBrand
        .find({ vehicleType, isActive: true })
        .select("name image vehicleType")
        .sort({ name: 1 })
        .lean();

      return response.OK({
        res,
        message: "Vehicle brands fetched successfully",
        payload: brands,
      });
    } catch (error) {
      logger.error(`Get Vehicle Brands Error: ${error.message}`);
      return response.INTERNAL_SERVER_ERROR({
        res,
        message: "Failed to fetch vehicle brands",
      });
    }
  }),

  // Get all vehicle models by brand
  getVehicleModels: asyncHandler(async (req, res) => {
    try {
      const { brandId } = req.query;

      // Verify brand exists
      const brand = await DB.vehicleBrand.findById(brandId).lean();
      if (!brand) {
        return response.NOT_FOUND({ res, message: "Brand not found" });
      }

      const models = await DB.vehicleModel
        .find({ brand: brandId, isActive: true })
        .select("name image brand vehicleType")
        .populate("brand", "name")
        .sort({ name: 1 })
        .lean();

      return response.OK({
        res,
        message: "Vehicle models fetched successfully",
        payload: models,
      });
    } catch (error) {
      logger.error(`Get Vehicle Models Error: ${error.message}`);
      return response.INTERNAL_SERVER_ERROR({
        res,
        message: "Failed to fetch vehicle models",
      });
    }
  }),
};
