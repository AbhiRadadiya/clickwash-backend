const cron = require("node-cron");
const fs = require("fs");
const moment = require("moment");
const util = require("util");
const execAsync = util.promisify(require("child_process").exec);
const path = require("path");
const cloudinary = require("../config/cloudinary.config"); // your cloudinary config
const logger = require("./logger.helper");

module.exports = {
    backupDatabase: async () => {
        cron.schedule("0 0 0 * * *", async () => {
            try {
                console.log("Running daily database backup...");

                const mongodbUrl = process.env.MONGODB_URI;
                const backupDirectory = path.join(__dirname, "../backup");

                if (!fs.existsSync(backupDirectory)) {
                    fs.mkdirSync(backupDirectory);
                }

                const timestamp = moment().format("YYYYMMDD_HHmmss");
                const backupFolder = path.join(backupDirectory, timestamp);
                const backupFileName = `${process.env.NODE_ENV}_backup_${timestamp}.tar.gz`;
                const backupFilePath = path.join(backupDirectory, backupFileName);

                // Run MongoDB dump
                const dumpCommand = `mongodump --uri="${mongodbUrl}" --out="${backupFolder}"`;
                await execAsync(dumpCommand);

                // Compress the dump folder
                const compressCommand = `tar -zcvf "${backupFilePath}" "${backupFolder}"`;
                await execAsync(compressCommand);

                // Upload to Cloudinary
                const cloudinaryResult = await cloudinary.uploader.upload(backupFilePath, {
                    resource_type: "raw",
                    folder: "database_backups",
                });

                console.log("Backup uploaded to Cloudinary:", cloudinaryResult.secure_url);

                // Clean up local files
                fs.rmSync(backupFolder, { recursive: true, force: true });
                fs.unlinkSync(backupFilePath);

            } catch (error) {
                logger.error(`CRON ERROR: ${error.message}`);
                console.error(error);
            }
        });
    },
};
