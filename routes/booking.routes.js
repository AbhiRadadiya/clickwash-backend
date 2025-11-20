const express = require("express");
const route = express.Router();
const APIS = require("../controllers/booking/booking.controller");
const VALIDATOR = require("../controllers/booking/booking.validator");
const {auth} = require("../middleware/auth");
const { ROLE } = require("../json/enums.json");

route.post("/", auth({ usersAllowed: [ROLE.USER, ROLE.ADMIN] }), VALIDATOR.create, APIS.createBooking);

route.get("/", auth({ usersAllowed: [ROLE.USER, ROLE.ADMIN, ROLE.SERVICE_PROVIDER] }), VALIDATOR.fetch, APIS.getBooking);

route.put("/:_id", auth({ usersAllowed: [ROLE.ADMIN, ROLE.USER, ROLE.SERVICE_PROVIDER] }), VALIDATOR.update, APIS.updateBooking);

route.delete("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.delete, APIS.deleteBooking);

module.exports = route;
