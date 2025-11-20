const express = require("express");
const route = express.Router();
const APIS = require("../controllers/vehicleType/vehicleType.controller");
const VALIDATOR = require("../controllers/vehicleType/vehicleType.validator");
const { auth } = require("../middleware/auth");
const { ROLE } = require("../json/enums.json");

route.post("/", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.create, APIS.createVehicleType);

route.get("/", VALIDATOR.fetch, APIS.getVehicleType);

route.put("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.update, APIS.updateVehicleType);

route.delete("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.delete, APIS.deleteVehicleType);

module.exports = route;
