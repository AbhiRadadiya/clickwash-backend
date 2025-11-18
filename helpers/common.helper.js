const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const env = require("../config/env.config");

function formatTime(ms) {
  if (ms < 1000) {
    return ms + "ms";
  } else if (ms < 60 * 1000) {
    const seconds = Math.floor(ms / 1000);
    return seconds + "s";
  } else if (ms < 60 * 60 * 1000) {
    const minutes = Math.floor(ms / (60 * 1000));
    const seconds = Math.floor((ms % (60 * 1000)) / 1000);
    return minutes + "m " + seconds + "s";
  } else {
    const hours = Math.floor(ms / (60 * 60 * 1000));
    const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
    const seconds = Math.floor((ms % (60 * 1000)) / 1000);
    return hours + "h " + minutes + "m " + seconds + "s";
  }
}

const hashPassword = async ({ password }) => {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  return hash;
};

const generateToken = async ({ data, expiresIn }) => {
  const token = jwt.sign(data, env.JWT_SECRET, {
    expiresIn: expiresIn || env.JWT_EXPIRES_IN,
  });
  return token;
};

const decodeToken = async ({ token }) => {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  return decoded;
};

const comparePassword = async ({ password, hash }) => {
  const isPasswordMatch = await bcrypt.compare(password, hash);
  return isPasswordMatch;
};

const generateOTP = async () => {
  const otp = Math.floor(100000 + Math.random() * 900000);
  return otp;
};

const checkItemExists = async (payload, DB) => {
  const exists = await DB.findOne(payload);
  return exists ? true : false;
};

function convertToSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

module.exports = {
  formatTime,
  hashPassword,
  generateToken,
  decodeToken,
  comparePassword,
  generateOTP,
  checkItemExists,
  convertToSlug,
};
