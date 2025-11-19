const AWS = require('aws-sdk');
const multer = require('multer');
const multerS3 = require('multer-s3');
const env = require('../../config/env.config');
const BASE_DIR = `${env.PROJECT_NAME}/${env.NODE_ENV}`;
const { HeadObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const dirMap = {
    /* 
    //* example for uploading files to different directories
    //* if fieldName is categoryImage, file will be uploaded to /category directory
    //* if fieldName is designImage, file will be uploaded to /mix/design directory
    
    categoryImage: 'category',
    designImage: 'mix/design',
    zip: '', */
};
const getDirectory = ({ fieldName }) => {
    return typeof dirMap[fieldName] === "string" ? dirMap[fieldName] : "others";
};

//* Set AWS credentials and region 
AWS.config.update({
    accessKeyId: env.ACCESSKEYID,
    secretAccessKey: env.SECRET_KEY,
    region: env.REGION,
});

const s3 = new AWS.S3();

//* Upload files
const upload = multer({
    storage: multerS3({
        s3: s3,
        bucket: env.BUCKET,
        contentType: multerS3.AUTO_CONTENT_TYPE,
        key: function (req, file, cb) {
            const dir = getDirectory({ fieldName: file.fieldname });

            //! file name will be generated from following
            const fileName = `${(new Date().getTime())}-${file.originalname}`;
            cb(null, `${BASE_DIR}/${dir}/${fileName}`);
        },
    }),
    limits: { fileSize: 1024 * 1024 * 20, files: 10 },
});

// delete file from s3
// Key format one: https://bucket-name.s3.region.amazonaws.com/project-name/node-env/file-name
const deleteFile = async ({ Key, Bucket = env.BUCKET } = {}) => {
    try {
        if (Key.startsWith('http')) Key = Key.split('.com')[1].substr(1);
        if (!await s3.send(new HeadObjectCommand({ Key, Bucket }))) return null;

        const data = await s3.send(new DeleteObjectCommand({ Key, Bucket }));
        return data;
    } catch (error) {
        return null;
    }
};

module.exports = {
    upload,
    deleteFile,
};