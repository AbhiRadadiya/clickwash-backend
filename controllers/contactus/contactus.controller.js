const messages = require("../../json/message.json");
const DB = require("../../models");
const { USER_TYPE: { ADMIN } } = require("../../json/enums.json");
const {  response } = require("../../helpers");


/* APIS For contactus */
module.exports = exports = {

    /* Create contactus API */
    createContactus: async (req, res) => {

        const contactus = await DB.contactus.create(req.body);
        return response.OK({ res, message: messages.CONTACTUS_CREATED_SUCCESSFULLY, payload: contactus });

    },

    /* Get contactus API */
    getContactus: async (req, res) => {

        let { page, limit, skip, sortBy, sortOrder, search, ...query } = req.query;

        page = parseInt(page) || 1;
        limit = parseInt(limit) || 100;
        sortBy = sortBy || "createdAt";
        sortOrder = sortOrder || -1;

        query = req.user?.roleId.name === ADMIN ? { ...query } : { isActive: true, ...query };
        search ? query.$or = [{ name: { $regex: search, $options: "i" } }] : ""

        const contactuss = await DB.contactus.find(query).sort({ [sortBy]: parseInt(sortOrder) }).skip((page - 1) * limit).limit(limit);

        return response.OK({ res, message: messages.CONTACTUS_FETCHED_SUCCESSFULLY, payload: { count: await DB.contactus.countDocuments(query), data: contactuss } });

    },

    /* Update contactus API*/
    updateContactus: async (req, res) => {

        let contactusExists = await DB.contactus.findOne({ _id: req.params._id, isActive: true }).lean();
        if (!contactusExists) return response.NOT_FOUND({ res, message: messages.CONTACTUS_NOT_FOUND });

        await DB.contactus.findByIdAndUpdate(req.params._id, req.body, { new: true, });
        return response.OK({ res, message: messages.CONTACTUS_UPDATED_SUCCESSFULLY, });

    },


    /* Delete contactus API*/
    deleteContactus: async (req, res) => {

        let contactusExists = await DB.contactus.findOne({ _id: req.params._id }).lean();
        if (!contactusExists) return response.NOT_FOUND({ res, message: messages.CONTACTUS_NOT_FOUND });

        await DB.contactus.findByIdAndDelete(req.params._id);
        return response.OK({ res, message: messages.CONTACTUS_DELETED_SUCCESSFULLY });

    },

};