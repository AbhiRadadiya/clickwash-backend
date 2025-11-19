const axios = require('axios');
require('dotenv').config();


// let data = JSON.stringify({
//     "to": "/topics/notify_all",
//     "notification": {
//         "title": "Bill Saathi - Bill Banao , Saathi ke sath!",
//         "body": "Create your first bill now!",
//     },
//     "data": {
//         "action": "openOffersScreen",
//         "entityId": "65115d72b4541351028fff14",
//         "thumbnailUrl": "https://storage.googleapis.com/pai-images/90b7a217a0b448c4a7cdacb6bd70fdfc.jpeg"
//     }
// });


//* send message to all users
const sendNotification = (data) => {


    let config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: 'https://fcm.googleapis.com/fcm/send',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.FCM_SERVER_KEY}`
        },
        data: data
    };

    return axios.request(config)
        .then((response) => {
            console.log('Notification sent successfully:');
            return { success: true, message: 'Notification sent successfully' }
        })
        .catch((error) => {
            console.error('Error sending notification:', error);
            return { success: false, message: error.message }
        });
}

module.exports = { sendNotification }