const axios = require('axios');
const Razorpay = require('razorpay');
const moment = require('moment');

// const instance = new Razorpay({ key_id: 'rzp_test_qG7Ymn4xRC6HlE', key_secret: '3mSdsg5n1RHpWzO9FmRxde0V' })
// const instance = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })

const createCustomer = async ({ email, name, contact, gstin }) => {

    try {
        //  if user already exists
        const existingCustomer = await instance.customers.fetch({ contact });
        if (existingCustomer) {
            return existingCustomer;
        }
        const response = await instance.customers.create({ email, name, contact, gstin });
        return response;
    } catch (error) {
        console.log(error);
        throw error;
    }
}

const createPaymentLink = async ({ amount, description, customer, planId, userId, couponCode, platform }) => {
    try {
        const expiryTime = moment().add(process.env.RAZORPAY_EXPIRY_HOURS, 'hours').unix()
        const callback_url = process.env.NODE_ENV === "local"
            ? `http://127.0.0.1:8003/api/v1/subscription/callback?planId=${planId}&userId=${userId}&platform=${platform}`
            : `${process.env.BACKEND_URL}/api/v1/subscription/callback?planId=${planId}&userId=${userId}&platform=${platform}`
        const response = await instance.paymentLink.create({
            amount: Number(amount) * 100,
            currency: 'INR',
            description,
            customer,
            callback_url: callback_url,
            callback_method: "get",
            "options": {
                "checkout": {
                    "method": {
                        "netbanking": true,
                        "card": true,
                        "upi": true,
                        "wallet": true
                    }
                }
            },
            notify: {
                sms: true,
                email: true
            },
            expire_by: expiryTime
        })
        return { success: true, data: response }
    } catch (error) {
        console.log(error);
        return { success: false, message: "PAYMENT LINK ERROR:- " + error.message }
    }
}

module.exports = {
    createCustomer,
    createPaymentLink
}
