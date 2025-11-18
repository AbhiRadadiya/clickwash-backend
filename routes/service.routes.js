const express = require("express");
const router = express.Router();
const {
  SERVICE: { VALIDATOR, APIS },
} = require("../controllers");
const { protect } = require("../middleware/auth");

router.get("/", APIS.getServices);
router.get("/:id", APIS.getService);
router.post("/", VALIDATOR.createServiceSchema, APIS.createService);
router.put("/:id", VALIDATOR.updateServiceSchema, APIS.updateService);
router.delete("/:id", protect, APIS.deleteService);

module.exports = router;
