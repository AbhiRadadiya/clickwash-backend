const DB = require("../../models");
const { response } = require('../../helpers');
const messages = require("../../json/message.json");
module.exports = {

    createRole: async (req, res) => {
        try {
            if (await DB.role.findOne({ name: req.body.name }).lean()) return response.DUPLICATE_VALUE({ res });
            return response.OK({ res, message: messages.OK, payload: await DB.role.create(req.body) });
            
        } catch (error) {
            logger.error(`✘  CREATE ROLE ERROR: ${error}`);
            return response.INTERNAL_SERVER_ERROR({ res, error });
        }
    },

};
