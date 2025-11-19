const express = require("express");
const router = express.Router();
const { UPLOAD: { APIS } } = require("../controllers");
const { upload, uploadToCloudinary} = require("../services/upload/cloudinary.upload");

/* Post Apis */
router.post("/", upload.single("image"), uploadToCloudinary, APIS.uploadFiles);

module.exports = router;
