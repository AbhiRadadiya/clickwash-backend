const express = require("express");
const router = express.Router();
const {auth} = require("../middleware/auth");
const { USER_TYPE: { ADMIN,USER } } = require("../json/enums.json");
const { VEHICLE_BRAND: { VALIDATOR, APIS } } = require("../controllers");
const { VEHICLE_MODAL: { VALIDATOR: VALIDATOR_MODAL, APIS: APIS_MODAL } } = require("../controllers");

// Brand Apis
router.post("/brands", auth({ usersAllowed: [ADMIN] }), VALIDATOR.create, APIS.createVehicleBrand )
router.get("/brands", auth({ usersAllowed: [USER, ADMIN] }), VALIDATOR.fetch, APIS.getVehicleBrand )
router.put("/brands/:_id", auth({ usersAllowed: [ADMIN] }), VALIDATOR.update, APIS.updateVehicleBrand )
router.delete("/brands/:_id", auth({ usersAllowed: [ADMIN] }), VALIDATOR.delete, APIS.deleteVehicleBrand )

// vehicle modals Apis

router.post("/modals", auth({ usersAllowed: [ADMIN] }), VALIDATOR_MODAL.create, APIS_MODAL.createVehicleModal )
router.get("/modals", auth({ usersAllowed: ["*"] }), VALIDATOR_MODAL.fetch, APIS_MODAL.getVehicleModal )
router.put("/modals/:_id", auth({ usersAllowed: [ADMIN] }), VALIDATOR_MODAL.update, APIS_MODAL.updateVehicleModal )
router.delete("/modals/:_id", auth({ usersAllowed: [ADMIN] }), VALIDATOR_MODAL.delete, APIS_MODAL.deleteVehicleModal )


module.exports = router;