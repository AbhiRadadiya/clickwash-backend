const messages = require("../../json/message.json");
const { response } = require("../../helpers");

/* APIS For Upload */
module.exports = exports = {
  /* Create Upload API */
  uploadFiles: async (req, res) => {

    console.log("File info:", req.file); // Debugging line to check file info
    
    try {
        return response.OK({
          res,
          message: messages.SUCCESS,
          payload: {
            imageUrl: req.file.location, // This is the Cloudinary URL
            publicId: req.file.key,       // Save if you want delete support later
          }
        });
      } catch (error) {
        return response.INTERNAL_SERVER_ERROR({ res, message: messages.INTERNAL_SERVER_ERROR });
      }
  },
};
