const {
  constants: {
    ENUM: { ROLE },
  },
  response,
  logger,
  common,
  otp,
  asyncHandler,
} = require("../../helpers");
const DB = require("../../models");
const messages = require("../../json/message.json");
const { checkItemExists } = require("../../helpers/common.helper");

module.exports = exports = {
  sendOTP: async (req, res) => {
    try {
      const { mobileNo, role } = req.body;

      const roleDoc = await DB.role.findOne({ name: role }).lean();
      if (!roleDoc) {
        return response.NOT_FOUND({ res, message: "Invalid role provided" });
      }

      const otpCode = otp.generateOTP();
      const otpExpiry = otp.getOTPExpiry();

      let user = await DB.user.findOne({ mobileNo });

      if (user) {
        user.otp = {
          code: otpCode,
          expiresAt: otpExpiry,
        };
        await user.save();
      } else {
        user = await DB.user.create({
          mobileNo,
          role: roleDoc._id,
          otp: {
            code: otpCode,
            expiresAt: otpExpiry,
          },
        });
      }

      await otp.sendOTPViaSMS(mobileNo, otpCode);
      logger.info(`OTP sent to ${mobileNo}: ${otpCode}`);

      return response.OK({
        res,
        message: "OTP sent successfully",
        payload: { mobileNo, otp: otpCode },
      });
    } catch (error) {
      logger.error(`Send OTP Error: ${error.message}`);
      return response.INTERNAL_SERVER_ERROR({
        res,
        message: "Failed to send OTP",
      });
    }
  },

  verifyOTP: async (req, res) => {
    try {
      const { mobileNo, otp: otpCode } = req.body;

      const user = await DB.user
        .findOne({ mobileNo })
        .select("otp")
        .populate("role", "name");

        console.log("user", user);
        

      if (!user) {
        return response.NOT_FOUND({
          res,
          message: "User not found. Please request OTP first.",
        });
      }

      const isValid = otp.verifyOTP(
        otpCode,
        user.otp?.code,
        user.otp?.expiresAt
      );

      if (!isValid) {
        return response.BAD_REQUEST({
          res,
          message: "Invalid or expired OTP",
        });
      }

      user.otp = undefined;
      user.isVerified = true;
      await user.save();

      const token = await common.generateToken({
        data: { _id: user._id, role: user.role.name },
      });

      return response.OK({
        res,
        message: "Login successful",
        payload: {
            _id: user._id,
            name: user.name,
            mobileNo: user.mobileNo,
            role: user.role.name,
            profileImage: user.profileImage,
            isVerified: user.isVerified,
            customerVehicle: user.customerVehicle,
            token,
        },
      });
    } catch (error) {
      logger.error(`Verify OTP Error: ${error.message}`);
      return response.INTERNAL_SERVER_ERROR({
        res,
        message: "Failed to verify OTP",
      });
    }
  },

  createServiceProvider: async (req, res) => {
    try {
      const { name, email, mobileNo, password, vehicleInfo } = req.body;

      const roleDoc = await DB.role
        .findOne({ name: "service_provider" })
        .lean();
      if (!roleDoc) {
        return response.NOT_FOUND({
          res,
          message: "Service provider role not found",
        });
      }

      if (await checkItemExists({ mobileNo }, DB.user)) {
        return response.BAD_REQUEST({
          res,
          message: "Phone number already exists",
        });
      }

      if (email && (await checkItemExists({ email }, DB.user))) {
        return response.BAD_REQUEST({ res, message: "Email already exists" });
      }

      const serviceProvider = await DB.user.create({
        name,
        email,
        mobileNo,
        password,
        role: roleDoc._id,
        vehicleInfo,
        isVerified: true,
      });

      return response.OK({
        res,
        message: "Service provider created successfully",
        payload: {
          _id: serviceProvider._id,
          name: serviceProvider.name,
          email: serviceProvider.email,
          mobileNo: serviceProvider.mobileNo,
        },
      });
    } catch (error) {
      logger.error(`Create Service Provider Error: ${error.message}`);
      return response.INTERNAL_SERVER_ERROR({
        res,
        message: "Failed to create service provider",
      });
    }
  },

  serviceProviderLogin: async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await DB.user
        .findOne({ email })
        .select("+password")
        .populate("role", "name")
        .lean();

      if (!user) {
        return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });
      }

      if (user.role.name !== "service_provider" && user.role.name !== "admin") {
        return response.BAD_REQUEST({
          res,
          message: "Invalid credentials",
        });
      }

      if (!user.isActive) {
        return response.BAD_REQUEST({
          res,
          message: messages.ACCOUNT_DEACTIVATED,
        });
      }

      const isPasswordMatch = await common.comparePassword({
        password: password,
        hash: user.password,
      });

      if (!isPasswordMatch) {
        return response.BAD_REQUEST({
          res,
          message: messages.INVALID_PASSWORD,
        });
      }

      const token = await common.generateToken({
        data: { _id: user._id, role: user.role.name },
      });

      return response.OK({
        res,
        message: messages.USER_LOGIN_SUCCESSFULLY,
        payload: {
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            mobileNo: user.mobileNo,
            role: user.role.name,
            profileImage: user.profileImage,
            isVerified: user.isVerified,
          },
          token,
        },
      });
    } catch (error) {
      logger.error(`Service Provider Login Error: ${error.message}`);
      return response.INTERNAL_SERVER_ERROR({
        res,
        message: "Login failed",
      });
    }
  },

  updateVehicleSelection: async (req, res) => {
    try {
      const { vehicleType, brandId, modelId } = req.body;
      const userId = req.user._id;

      const updateData = {};

      if (vehicleType) {
        updateData["customerVehicle.vehicleType"] = vehicleType;
      }
      if (brandId) {
        const brand = await DB.vehicleBrand.findById(brandId);
        if (!brand) {
          return response.NOT_FOUND({ res, message: "Brand not found" });
        }
        updateData["customerVehicle.brand"] = brandId;
      }
      if (modelId) {
        const model = await DB.vehicleModel.findById(modelId);
        if (!model) {
          return response.NOT_FOUND({ res, message: "Model not found" });
        }
        updateData["customerVehicle.model"] = modelId;
      }

      const user = await DB.user
        .findByIdAndUpdate(userId, updateData, {
          new: true,
          runValidators: true,
        })
        .populate("customerVehicle.brand")
        .populate("customerVehicle.model")
        .populate("role", "name");

      if (!user) {
        return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });
      }

      return response.OK({
        res,
        message: "Vehicle selection updated successfully",
        payload: {
          customerVehicle: user.customerVehicle,
        },
      });
    } catch (error) {
      logger.error(`Update Vehicle Selection Error: ${error.message}`);
      return response.INTERNAL_SERVER_ERROR({
        res,
        message: "Failed to update vehicle selection",
      });
    }
  },

  getMe: asyncHandler(async (req, res) => {
    const user = await DB.user
      .findById(req.user._id)
      .populate("role", "name")
      .lean();

    if (!user) {
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });
    }

    return response.OK({
      res,
      message: messages.USER_FETCHED_SUCCESSFULLY,
      payload: user,
    });
  }),

  updateProfile: asyncHandler(async (req, res) => {
    const { name, mobileNo, profileImage, address } = req.body;

    const fieldsToUpdate = {};
    if (name) fieldsToUpdate.name = name;
    if (mobileNo) fieldsToUpdate.mobileNo = mobileNo;
    if (profileImage) fieldsToUpdate.profileImage = profileImage;
    if (address) fieldsToUpdate.address = address;

    const user = await DB.user
      .findByIdAndUpdate(req.user._id, fieldsToUpdate, {
        new: true,
        runValidators: true,
      })
      .populate("role", "name");

    if (!user) {
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });
    }

    return response.OK({
      res,
      message: messages.PROFILE_UPDATED_SUCCESSFULLY,
      payload: user,
    });
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return response.BAD_REQUEST({
        res,
        message: "Please provide current and new password",
      });
    }

    const user = await DB.user.findById(req.user._id).select("+password");

    if (!user) {
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });
    }

    const isMatch = await common.comparePassword({
      password: currentPassword,
      hash: user.password,
    });

    if (!isMatch) {
      return response.BAD_REQUEST({
        res,
        message: "Current password is incorrect",
      });
    }

    user.password = newPassword;
    await user.save();

    return response.OK({
      res,
      message: messages.PASSWORD_CHANGED_SUCCESSFULLY,
    });
  }),
};
