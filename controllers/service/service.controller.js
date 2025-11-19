const messages = require("../../json/message.json");
const DB = require("../../models");
const { ROLE, VEHICLE_TYPE } = require("../../json/enums.json");
const { response } = require("../../helpers");

/* APIS For service */
module.exports = exports = {
  /* Create service API */
  createService: async (req, res) => {
    const { title, categoryId, vehicleBrandId, vehicleType } = req.body;

    // Verify category exists
    const categoryExists = await DB.serviceCategory
      .findOne({
        _id: categoryId,
        isActive: true,
      })
      .lean();

    if (!categoryExists) {
      return response.NOT_FOUND({
        res,
        message: "Service category not found",
      });
    }

    // Verify vehicle brand exists
    const brandExists = await DB.vehicleBrandModel
      .findOne({
        _id: vehicleBrandId,
      })
      .lean();

    if (!brandExists) {
      return response.NOT_FOUND({
        res,
        message: "Vehicle brand not found",
      });
    }

    // Check for duplicate service
    const serviceExists = await DB.service
      .findOne({
        title,
        categoryId,
        vehicleBrandId,
        vehicleType,
      })
      .lean();

    if (serviceExists) {
      return response.DUPLICATE_VALUE({
        res,
        message:
          "Service with this title already exists for this category and vehicle",
      });
    }

    const service = await DB.service.create(req.body);

    // Populate the response
    const populatedService = await DB.service
      .findById(service._id)
      .populate("categoryId", "name slug")
      .populate("vehicleBrandId", "name")
      .populate("includedItems", "title icon")
      .populate("addonItems", "name price vehicleType")
      .lean();

    return response.OK({
      res,
      message: "Service created successfully",
      payload: populatedService,
    });
  },

  /* Get service API */
  getService: async (req, res) => {
    let {
      page,
      limit,
      sortBy,
      sortOrder,
      search,
      categoryId,
      vehicleType,
      isPopular,
      ...query
    } = req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 100;
    sortBy = sortBy || "createdAt";
    sortOrder = sortOrder || -1;

    // Filter inactive items for non-admin users
    if (req.user?.role?.name !== ROLE.ADMIN) {
      query.isActive = true;
    }

    // Filter by category
    if (categoryId) {
      query.categoryId = categoryId;
    }

    // Filter by vehicle type
    if (vehicleType) {
      query.vehicleType = vehicleType;
    }

    // Filter popular services
    if (isPopular !== undefined) {
      query.isPopular = isPopular === "true" || isPopular === true;
    }

    // Search functionality
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const services = await DB.service
      .find(query)
      .populate("categoryId", "name slug image")
      .populate("vehicleBrandId", "name")
      .populate("includedItems", "title icon")
      .populate("addonItems", "name price vehicleType image")
      .sort({ [sortBy]: parseInt(sortOrder) })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const count = await DB.service.countDocuments(query);

    return response.OK({
      res,
      message: "Services fetched successfully",
      payload: { count, data: services },
    });
  },

  /* Get single service by ID */
  getServiceById: async (req, res) => {
    const service = await DB.service
      .findById(req.params._id)
      .populate("categoryId", "name slug image")
      .populate("vehicleBrandId", "name")
      .populate("includedItems", "title icon")
      .populate("addonItems", "name price vehicleType image")
      .lean();

    if (!service) {
      return response.NOT_FOUND({
        res,
        message: "Service not found",
      });
    }

    return response.OK({
      res,
      message: "Service fetched successfully",
      payload: service,
    });
  },

  /* Update service API */
  updateService: async (req, res) => {
    const serviceExists = await DB.service
      .findOne({
        _id: req.params._id,
      })
      .lean();

    if (!serviceExists) {
      return response.NOT_FOUND({
        res,
        message: "Service not found",
      });
    }

    // Verify category if being updated
    if (req.body.categoryId) {
      const categoryExists = await DB.serviceCategory
        .findOne({
          _id: req.body.categoryId,
        })
        .lean();

      if (!categoryExists) {
        return response.NOT_FOUND({
          res,
          message: "Service category not found",
        });
      }
    }

    // Verify vehicle brand if being updated
    if (req.body.vehicleBrandId) {
      const brandExists = await DB.vehicleBrandModel
        .findOne({
          _id: req.body.vehicleBrandId,
        })
        .lean();

      if (!brandExists) {
        return response.NOT_FOUND({
          res,
          message: "Vehicle brand not found",
        });
      }
    }

    const updatedService = await DB.service
      .findByIdAndUpdate(req.params._id, req.body, { new: true })
      .populate("categoryId", "name slug image")
      .populate("vehicleBrandId", "name")
      .populate("includedItems", "title icon")
      .populate("addonItems", "name price vehicleType image");

    return response.OK({
      res,
      message: "Service updated successfully",
      payload: updatedService,
    });
  },

  /* Delete service API */
  deleteService: async (req, res) => {
    const serviceExists = await DB.service
      .findOne({
        _id: req.params._id,
      })
      .lean();

    if (!serviceExists) {
      return response.NOT_FOUND({
        res,
        message: "Service not found",
      });
    }

    await DB.service.findByIdAndDelete(req.params._id);
    return response.OK({
      res,
      message: "Service deleted successfully",
    });
  },
};
