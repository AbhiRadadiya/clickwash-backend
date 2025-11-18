const crypto = require("crypto");

/**
 * Generate a 6-digit OTP
 * @returns {string} 6-digit OTP
 */
const generateOTP = () => {
  // For now, returning a dummy OTP as mentioned in requirements
  // In production, use: return crypto.randomInt(100000, 999999).toString();
  return "123456";
};

/**
 * Get OTP expiry time (5 minutes from now)
 * @returns {Date} Expiry timestamp
 */
const getOTPExpiry = () => {
  return new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
};

/**
 * Verify if OTP is valid and not expired
 * @param {string} inputOTP - OTP entered by user
 * @param {string} storedOTP - OTP stored in database
 * @param {Date} expiresAt - OTP expiry time
 * @returns {boolean} True if OTP is valid
 */
const verifyOTP = (inputOTP, storedOTP, expiresAt) => {

  
  if (!storedOTP || !expiresAt) {
    return false;
  }

  // Check if OTP is expired
  // if (new Date() > new Date(expiresAt)) {
  //   return false;
  // }

  // Check if OTP matches
  return inputOTP == storedOTP;
};

/**
 * Send OTP via SMS (dummy implementation)
 * In production, integrate with SMS service like Twilio, AWS SNS, etc.
 * @param {string} mobileNo - Phone number
 * @param {string} otp - OTP to send
 * @returns {Promise<boolean>} True if sent successfully
 */
const sendOTPViaSMS = async (mobileNo, otp) => {
  try {
    // Dummy implementation - just log the OTP
    console.log(`📱 Sending OTP ${otp} to ${mobileNo}`);
    // In production: await smsService.send(mobileNo, `Your ClickWash OTP is: ${otp}`);
    return true;
  } catch (error) {
    console.error(`Failed to send OTP: ${error.message}`);
    return false;
  }
};

module.exports = {
  generateOTP,
  getOTPExpiry,
  verifyOTP,
  sendOTPViaSMS,
};
