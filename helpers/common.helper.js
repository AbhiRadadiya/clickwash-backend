const os = require("os");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function flatten({ data, prefix = "" } = {}) {
  const _flatten = {};
  function __flatten({ data, prefix = "" } = {}) {
    for (const key in data) {
      if (typeof data[key] !== "object")
        _flatten[`${prefix}${key}`] = data[key];
      else __flatten({ data: data[key], prefix: `${prefix}${key}.` });
    }
  }
  __flatten({ data, prefix });
  return _flatten;
}
function removedURLParams(url) {
  return url.match(/\/api\/v1\/[^/?#]+/)
    ? url.match(/\/api\/v1\/[^/?#]+/)[0]
    : "[No Match Found]";
}
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  let localIP;

  Object.keys(interfaces).forEach((interfaceName) => {
    const interfaceData = interfaces[interfaceName];
    for (let i = 0; i < interfaceData.length; i++) {
      const { address, family, internal } = interfaceData[i];
      if (family === "IPv4" && !internal) {
        localIP = address;
        break;
      }
    }
  });

  return localIP;
}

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

function setPrecision(value, precision = 2) {
  return parseFloat(value.toFixed(precision));
}

const hashPassword = async ({ password }) => {
  console.log("🚀 ~ hashPassword ~ password:", password);

  const hash = await bcrypt.hash(password, 10);
  return hash;
};

const generateToken = async ({ data, expiresIn }) => {
  const token = jwt.sign(data, process.env.JWT_SECRET, {
    expiresIn: expiresIn ? expiresIn : process.env.JWT_EXPIRES_IN,
  });
  return token;
};

const decodeToken = async ({ token }) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  return decoded;
};

const comparePassword = async ({ password, hash }) => {
  const isPasswordMatch = await bcrypt.compare(password, hash);
  return isPasswordMatch;
};

const generateOTP = () => {
  return "123456"; // For testing purpose, replace with real OTP generation logic
};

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

const getOTPExpiry = () => {
  return new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
};
//* check record is exists or not
const checkItemExists = async (payload, DB) => {
  const exists = await DB.findOne(payload);
  return exists ? true : false;
};
//* convert category name to slug
function convertToSlug(categoryName) {
  return categoryName
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-") // Replace spaces and underscores with hyphens
    .replace(/[^\w\-]+/g, "") // Remove non-alphanumeric characters
    .replace(/\-\-+/g, "-") // Replace multiple hyphens with a single one
    .replace(/^-+|-+$/g, ""); // Remove hyphens from start and end
}

module.exports = {
  flatten,
  getLocalIP,
  formatTime,
  removedURLParams,
  hashPassword,
  generateToken,
  decodeToken,
  setPrecision,
  comparePassword,
  generateOTP,
  checkItemExists,
  convertToSlug,
  getOTPExpiry,
    verifyOTP,
};
