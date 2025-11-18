const express = require("express");
const router = express.Router();
const {
  VEHICLE: { VALIDATOR, APIS },
} = require("../controllers");

router.get("/brands", VALIDATOR.getVehicleBrandsSchema, APIS.getVehicleBrands);
router.get("/models", VALIDATOR.getVehicleModelsSchema, APIS.getVehicleModels);

module.exports = router;
