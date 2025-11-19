const messages = require("../../json/message.json");
const DB = require("../../models");
const { response } = require("../../helpers");
const {
  constants: {
    ENUM: { ROLE },
  },
} = require("../../helpers");

/* APIS For serviceCategory */
module.exports = exports = {
  /* Create serviceCategory API */
  createServiceCategory: async (req, res) => {
    const { name, slug } = req.body;

    const serviceCategoryExists = await DB.serviceCategory
      .findOne({
        $or: [{ name }, { slug }],
      })
      .lean();

    if (serviceCategoryExists) {
      return response.DUPLICATE_VALUE({
        res,
        message: "Service category with this name or slug already exists",
      });
    }

    const serviceCategory = await DB.serviceCategory.create(req.body);
    return response.OK({
      res,
      message: "Service category created successfully",
      payload: serviceCategory,
    });
  },

  /* Get serviceCategory API */
  getServiceCategory: async (req, res) => {
    let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

    page = parseInt(page) || 1;
    limit = parseInt(limit) || 100;
    sortBy = sortBy || "createdAt";
    sortOrder = sortOrder || -1;

    // Filter inactive items for non-admin users
    if (req.user?.role?.name !== ROLE.ADMIN) {
      query.isActive = true;
    }

    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { slug: { $regex: search, $options: "i" } },
      ];
    }

    const serviceCategories = await DB.serviceCategory
      .find(query)
      .sort({ [sortBy]: parseInt(sortOrder) })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const count = await DB.serviceCategory.countDocuments(query);

    return response.OK({
      res,
      message: "Service categories fetched successfully",
      payload: { count, data: serviceCategories },
    });
  },

  /* Update serviceCategory API */
  updateServiceCategory: async (req, res) => {
    const serviceCategoryExists = await DB.serviceCategory
      .findOne({
        _id: req.params._id,
      })
      .lean();

    if (!serviceCategoryExists) {
      return response.NOT_FOUND({
        res,
        message: "Service category not found",
      });
    }

    // Check for duplicate name/slug if updating
    if (req.body.name || req.body.slug) {
      const duplicate = await DB.serviceCategory
        .findOne({
          _id: { $ne: req.params._id },
          $or: [
            ...(req.body.name ? [{ name: req.body.name }] : []),
            ...(req.body.slug ? [{ slug: req.body.slug }] : []),
          ],
        })
        .lean();

      if (duplicate) {
        return response.DUPLICATE_VALUE({
          res,
          message: "Service category with this name or slug already exists",
        });
      }
    }

    const updatedCategory = await DB.serviceCategory.findByIdAndUpdate(
      req.params._id,
      req.body,
      { new: true }
    );

    return response.OK({
      res,
      message: "Service category updated successfully",
      payload: updatedCategory,
    });
  },

  /* Delete serviceCategory API */
  deleteServiceCategory: async (req, res) => {
    const serviceCategoryExists = await DB.serviceCategory
      .findOne({
        _id: req.params._id,
      })
      .lean();

    if (!serviceCategoryExists) {
      return response.NOT_FOUND({
        res,
        message: "Service category not found",
      });
    }

    // Check if any services are using this category
    const servicesCount = await DB.service.countDocuments({
      categoryId: req.params._id,
    });

    if (servicesCount > 0) {
      return response.BAD_REQUEST({
        res,
        message: `Cannot delete. ${servicesCount} service(s) are using this category`,
      });
    }

    await DB.serviceCategory.findByIdAndDelete(req.params._id);
    return response.OK({
      res,
      message: "Service category deleted successfully",
    });
  },
};
