const { Router } = require("express");
const {
  ADDON: { VALIDATOR, APIS },
} = require("../controllers");
const {auth} = require("../middleware/auth");
const {
  constants: {
    ENUM: { ROLE },
  },
} = require("../helpers");

const route = Router();

route.post("/", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.create, APIS.createAddon);
route.get("/", VALIDATOR.fetch, APIS.getAddon);
route.put("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.update, APIS.updateAddon);
route.delete("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.delete, APIS.deleteAddon);

module.exports = route;
