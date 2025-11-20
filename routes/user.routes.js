const express = require("express");
const router = express.Router();

const { auth } = require("../middleware/auth");
const {
  constants: {
    ENUM: { ROLE },
  },
} = require("../helpers");

const {
  USER: { VALIDATOR, APIS },
} = require("../controllers");

/* Get Apis */
router.get("/", auth({ usersAllowed: ["*"] }), VALIDATOR.fetch, APIS.getUser);

/* Post Apis */
router.post("/signup", VALIDATOR.signup, APIS.signUp);
router.post("/signin", VALIDATOR.signIn, APIS.signIn);
router.post("/sent-otp", VALIDATOR.sendOtp, APIS.sendOtp);
router.post("/forgot", VALIDATOR.forgot, APIS.forgot);
router.post("/verify-otp", VALIDATOR.verifyOtp, APIS.verifyOtp);
router.post(
  "/check-mobileNo",
  VALIDATOR.mobileNoChecker,
  APIS.mobileNumberChecker
);

/* Put Apis */
router.put(
  "/resetPassword",
  auth({ usersAllowed: ["*"] }),
  VALIDATOR.resetForgotPassword,
  APIS.resetForgotPassword
);
router.put(
  "/changePassword",
  auth({ usersAllowed: ["*"] }),
  VALIDATOR.changePassword,
  APIS.changePassword
);
router.put(
  "/request-sent",
  VALIDATOR.setForgotPasswordRequest,
  APIS.setForgotPasswordRequest
);
// Save particular vehicle brand and modal for user
router.put(
  "/save-vehicle",
  auth({ usersAllowed: [ROLE.USER] }),
  VALIDATOR.saveUserVehicle,
  APIS.saveUserVehicle
);

router.put(
  "/:_id",
  auth({ usersAllowed: ["*"] }),
  VALIDATOR.update,
  APIS.update
);

/* Patch Apis */
router.patch(
  "/toggleActive/:_id",
  auth({ usersAllowed: [ROLE.ADMIN] }),
  VALIDATOR.toggleActive,
  APIS.toggleActive
);

router.delete(
  "/:_id",
  auth({ usersAllowed: [ROLE.ADMIN, ROLE.USER] }),
  VALIDATOR.toggleActive,
  APIS.deleteUser
);
router.delete(
  "/permanent-delete/:_id",
  auth({ usersAllowed: [ROLE.ADMIN] }),
  VALIDATOR.toggleActive,
  APIS.permanentDeleteUser
);

module.exports = router;
