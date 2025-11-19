
module.exports = {
  USER : {
    VALIDATOR: require("./user/user.validator"),
    APIS: require("./user/user.controller"),
  },
 
    VEHICLE : {
    VALIDATOR: require("./vehicle/vehicle.validator"),
    APIS: require("./vehicle/vehicle.controller"),
  },

  ROLE : {
    VALIDATOR: require("./role/role.validator"),
    APIS: require("./role/role.controller"),
  },
  
  SERVICE : {
    VALIDATOR: require("./service/service.validator"),
    APIS: require("./service/service.controller"),
  },
  BOOKING : {
    VALIDATOR: require("./booking/booking.validator"),
    APIS: require("./booking/booking.controller"),
  },

  UPLOAD : {
    VALIDATOR: require("./upload/upload.validator"),
    APIS: require("./upload/upload.controller"),
  },
};
