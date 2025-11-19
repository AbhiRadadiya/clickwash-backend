const { Router } = require("express");
const {
  SERVICE: { APIS, VALIDATOR },
} = require("../controllers");
const {auth} = require("../middleware/auth");
const {
  constants: {
    ENUM: { ROLE },
  },
} = require("../helpers");

const route = Router();

route.post("/", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.create, APIS.createService);
route.get("/", VALIDATOR.fetch, APIS.getService);
route.get("/:_id", VALIDATOR.fetchById, APIS.getServiceById);
route.put("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.update, APIS.updateService);
route.delete("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.delete, APIS.deleteService);

module.exports = route;
