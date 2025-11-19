require('dotenv').config();
const AWS = require('aws-sdk');

module.exports = {
    uploadS3: async ({ file, body, fileName }) => {
        // Upload to S3 bucket
        AWS.config.update({
            accessKeyId: process.env.ACCESSKEYID,
            secretAccessKey: process.env.SECRET_KEY,
            region: process.env.REGION,
            ContentType: "application/pdf",
            ContentDisposition: "attachment",
            ACL: "public-read"
        });

        const s3 = new AWS.S3();

        const uploadParams = {
            Bucket: process.env.BUCKET,
            Key: fileName,
            Body: body,
        };

        // Execute the upload to S3 using promises
        const data = await s3.upload(uploadParams).promise();
        return data
    }
}