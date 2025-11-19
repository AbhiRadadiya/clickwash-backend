module.exports = {
    REFERRAL_NOTIFICATION: ({ to, data = { action: "openRefrrelScreen" }, userName }) => {
        if (!to || !userName) return { success: false, message: "to and userName are required" }
        return {
            ...Array.isArray(to) ? { registration_ids: to } : { to },
            "notification": {
                "title": `Referral Notification.`,
                "body": `Your referred user ${userName || ""} registered successfully`
            },
            data
        }
    },
    GET_REFERRED_DISCOUNT_NOTIFICATION: ({ to, data = { action: "openRefrrelScreen" }, discount }) => {
        if (!to || !discount) return { success: false, message: "to and discount are required" }
        return {
            ...Array.isArray(to) ? { registration_ids: to } : { to },
            "notification": {
                "title": `Referral Notification - Discount Added.`,
                "body": `You’ve received the ${discount}% of discount, check it now.`
            },
            data
        }
    }
}