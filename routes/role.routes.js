const express = require("express");
const router = express.Router();

const { auth } = require("../middleware/auth");
const { constants: { ENUM: { ROLE } } } = require("../helpers")

const { ROLE: { VALIDATOR, APIS } } = require("../controllers");

/* Post Apis */
router.post("/", 
    auth({ usersAllowed: [ROLE.ADMIN] }),
     VALIDATOR.createRole, APIS.createRole);

/* Get Apis */
router.get("/", 
    auth({ usersAllowed: [ROLE.ADMIN, ROLE.USER] }),
     APIS.getRoles);

module.exports = router;
