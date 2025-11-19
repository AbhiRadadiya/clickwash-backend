const { Router } = require("express");
const {
  SERVICE_ITEM: { APIS, VALIDATOR },
} = require("../controllers");
const {auth} = require("../middleware/auth");
const {
  constants: {
    ENUM: { ROLE },
  },
} = require("../helpers");

const route = Router();

route.post("/", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.create, APIS.createServiceItem);
route.get("/", VALIDATOR.fetch, APIS.getServiceItem);
route.put("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.update, APIS.updateServiceItem);
route.delete("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.delete, APIS.deleteServiceItem);

module.exports = route;
