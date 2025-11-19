const express = require("express");
const router = express.Router();
const {
  VEHICLE: { VALIDATOR, APIS },
} = require("../controllers");
const { constants: { ENUM: { ROLE } } } = require("../helpers");
const {auth} = require("../middleware/auth");

router.get("/brands", VALIDATOR.getVehicleBrandsSchema, APIS.getVehicleBrands);
router.get("/models", VALIDATOR.getVehicleModelsSchema, APIS.getVehicleModels);

// route for crud and also make sure only admin can access these apis
router.post("/brands",auth({ usersAllowed: [ROLE.ADMIN] }), VALIDATOR.createVehicleBrand, APIS.createVehicleBrand);

module.exports = router;
