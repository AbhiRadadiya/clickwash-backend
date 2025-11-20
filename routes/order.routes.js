const express = require("express");
const route = express.Router();
const APIS = require("../controllers/order/order.controller");
const VALIDATOR = require("../controllers/order/order.validator");
const  {auth}  = require("../middleware/auth");
const { ROLE } = require("../json/enums.json");

route.post("/", auth({ usersAllowed: [ROLE.USER, ROLE.ADMIN] }), VALIDATOR.create, APIS.createOrder);

route.get("/", auth({ usersAllowed: [ROLE.USER, ROLE.ADMIN] }), VALIDATOR.fetch, APIS.getOrder);

route.put("/:_id", auth({ usersAllowed: [ROLE.USER, ROLE.ADMIN] }), VALIDATOR.update, APIS.updateOrder);

module.exports = route;
