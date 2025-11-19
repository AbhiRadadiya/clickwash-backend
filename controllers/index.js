module.exports = {
  ROLE: {
    APIS: require("./role/role.controller"),
    VALIDATOR: require("./role/role.validator"),
  },
  USER: {
    APIS: require("./user/user.controller"),
    VALIDATOR: require("./user/user.validator"),
  },
  UPLOAD: {
    APIS: require("./upload/upload.controller"),
    VALIDATOR: require("./upload/upload.validator"),
  },
  CONTACTUS: {
    APIS: require("./contactus/contactus.controller"),
    VALIDATOR: require("./contactus/contactus.validator"),
  },
  VEHICLE_BRAND: {
    APIS: require("./vehicleBrand/vehicleBrand.controller"),
    VALIDATOR: require("./vehicleBrand/vehicleBrand.validator"),
  },

  VEHICLE_MODAL: {
    APIS: require("./vehicleModal/vehicleModal.controller"),
    VALIDATOR: require("./vehicleModal/vehicleModal.validator"),
  },

  SERVICE_CATEGORY: {
    APIS: require("./serviceCategory/serviceCategory.controller"),
    VALIDATOR: require("./serviceCategory/serviceCategory.validator"),
  },

  SERVICE: {
    APIS: require("./service/service.controller"),
    VALIDATOR: require("./service/service.validator"),
  },

  ADDON: {
    APIS: require("./addon/addon.controller"),
    VALIDATOR: require("./addon/addon.validator"),
  },

  TIME_SLOT: {
    APIS: require("./timeSlot/timeSlot.controller"),
    VALIDATOR: require("./timeSlot/timeSlot.validator"),
  },

  SERVICE_ITEM: {
    APIS: require("./serviceItem/serviceItem.controller"),
    VALIDATOR: require("./serviceItem/serviceItem.validator"),
  },
};
