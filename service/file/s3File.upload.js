const fs = require("fs");
const env = require("../../config/env.config");
const response = require("../../helpers/response.helper");
const messages = require("../../json/message.json");
const multer = require("multer");
const cloudinary = require("../../config/cloudinary.config");
const { compressImage } = require("../../helpers/common.helper");

const BASE_DIR = `${env.PROJECT_NAME}/${env.NODE_ENV}`;

const dirMap = {
    // Example mapping if needed later
    // categoryImage: 'category',
};

const getDirectory = ({ fieldName }) => {
    return typeof dirMap[fieldName] === "string" ? dirMap[fieldName] : "others";
};

const getCloudinaryFolder = ({ fieldName }) => {
    const dir = getDirectory({ fieldName });
    return `${BASE_DIR}/${dir}`;
};

// Multer local temp storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (!fs.existsSync("uploads/")) fs.mkdirSync("uploads/");
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        let { originalname } = file;
        originalname = originalname.replace(/\s/g, "-");
        cb(null, `${Date.now()}-${originalname}`);
    },
});

const upload = multer({ storage });

const uploadToCloudinary = async (req, res, next) => {
    try {
        if (!req?.file) return next();

        const { path, fieldname, filename } = req.file;
        const folder = getCloudinaryFolder({ fieldName: fieldname });

        // (Optional) if you want compression uncomment below:
        // const comp = await compressImage(path);
        // const filePath = comp.success ? comp.data : path;

        const result = await cloudinary.uploader.upload(path, {
            folder,
            public_id: filename.split(".")[0],
            resource_type: "image",
        });

        fs.unlinkSync(path); // remove temp local file

        req.file.location = result.secure_url;     // URL to store in MongoDB
        req.file.key = result.public_id;           // Needed for delete support later

        return next();
    } catch (error) {
        console.log(error);
        return response.INTERNAL_SERVER_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR });
    }
};

module.exports = {
    upload,
    uploadToCloudinary,
};
