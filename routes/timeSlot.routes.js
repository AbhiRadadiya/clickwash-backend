const { Router } = require("express");
const {
  TIME_SLOT: { VALIDATOR, APIS },
} = require("../controllers");
const {auth} = require("../middleware/auth");
const {
  constants: {
    ENUM: { ROLE },
  },
} = require("../helpers");

const route = Router();

route.post("/", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.create, APIS.createTimeSlot);
route.post("/bulk", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.bulkCreate, APIS.bulkCreateTimeSlots);
route.get("/", VALIDATOR.fetch, APIS.getTimeSlot);
route.put("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.update, APIS.updateTimeSlot);
route.delete("/:_id", auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.delete, APIS.deleteTimeSlot);

module.exports = route;
