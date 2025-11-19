const { Router } = require("express");
const {
  SERVICE_CATEGORY: { APIS, VALIDATOR },
} = require("../controllers");
const {auth} = require("../middleware/auth");
const {
  constants: {
    ENUM: { ROLE },
  },
} = require("../helpers");
const route = Router();


route.post("/", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.create, APIS.createServiceCategory);
route.get("/", VALIDATOR.fetch, APIS.getServiceCategory);
route.put("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.update, APIS.updateServiceCategory);
route.delete("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.delete, APIS.deleteServiceCategory);

module.exports = route;
