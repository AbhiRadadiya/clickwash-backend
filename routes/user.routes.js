const express = require("express");
const router = express.Router();
const {
  USER: { VALIDATOR, APIS },
} = require("../controllers");
const { protect } = require("../middleware/auth");

router.post("/send-otp", VALIDATOR.sendOTPSchema, APIS.sendOTP);
router.post("/verify-otp", VALIDATOR.verifyOTPSchema, APIS.verifyOTP);
router.post(
  "/service-provider/login",
  VALIDATOR.serviceProviderLoginSchema,
  APIS.serviceProviderLogin
);
router.post(
  "/service-provider/create",
  VALIDATOR.createServiceProviderSchema,
  APIS.createServiceProvider
);

router.get("/me", protect, APIS.getMe);
router.put("/profile", VALIDATOR.updateProfileSchema, APIS.updateProfile);
router.put(
  "/change-password",
  VALIDATOR.changePasswordSchema,
  APIS.changePassword
);

router.put(
  "/vehicle/type",
  VALIDATOR.selectVehicleTypeSchema,
  APIS.updateVehicleSelection
);
router.put(
  "/vehicle/brand",
  VALIDATOR.selectVehicleBrandSchema,
  APIS.updateVehicleSelection
);
router.put(
  "/vehicle/model",
  VALIDATOR.selectVehicleModelSchema,
  APIS.updateVehicleSelection
);

module.exports = router;
