const {
  constants: {
    ENUM: { ROLE },
  },
  response,
  logger,
  common,
} = require("../../helpers");
const DB = require("../../models");
const messages = require("../../json/message.json");
const { checkItemExists } = require("../../helpers/common.helper");
module.exports = exports = {
  signIn: async (req, res) => {
    let { mobileNo, platform } = req.body;

    const user = await DB.user
      .findOne({ mobileNo })
      .populate("roleId", "name")
      .lean();

    if (!user)
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

    //* check user is active or not
    if (!user.isActive)
      return response.BAD_REQUEST({ res, message: messages.USER_DELETED });

    if (!user.password)
      return response.BAD_REQUEST({ res, message: messages.INVALID_PASSWORD });

    const isPasswordMatch = await common.comparePassword({
      password: req.body.password,
      hash: user.password,
    });
    if (!isPasswordMatch)
      return response.BAD_REQUEST({ res, message: messages.INVALID_PASSWORD });

    const token = await common.generateToken({
      data: { _id: user._id, role: user.roleId.name, platform },
    });

    return response.OK({
      res,
      message: messages.USER_LOGIN_SUCCESSFULLY,
      payload: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        mobileNo: user.mobileNo,
        role: user.roleId.name,
        createdAt: user.createdAt,
        token,
      },
    });
  },

  signUp: async (req, res) => {
    let { mobileNo } = req.body;

    const roleExists = await DB.role.findOne({ name: req.body.role }).lean();
    if (!roleExists)
      return response.NOT_FOUND({ res, message: messages.ROLE_NOT_FOUND });

    req.body.roleId = roleExists._id;

    //* check username and mobile no already exists
    if (mobileNo && (await checkItemExists({ mobileNo }, DB.user)))
      return response.BAD_REQUEST({ res, message: messages.MOBILE_NO_EXISTS });
    let userExists = await DB.user.findOne({ mobileNo }).lean();
    if (userExists && !userExists.isActive)
      return response.BAD_REQUEST({ res, message: messages.USER_DELETED });

    const newUser = await DB.user.create(req.body);

    exports.signIn(req, res);
  },

  mobileNumberChecker: async (req, res) => {
    let { mobileNo } = req.body;

    let mobileNumberExist = await DB.user.findOne({ mobileNo });

    if (mobileNumberExist)
      return response.BAD_REQUEST({ res, message: messages.MOBILE_NO_EXISTS });

    return response.OK({ res, message: "" });
  },

  sendOtp: async (req, res) => {
    try {
      const { mobileNo } = req.body;

      const userRole = await DB.role.findOne({ name: ROLE.USER }).lean();
      if (!userRole)
        return response.INTERNAL_SERVER_ERROR({
          res,
          message: messages.ROLE_NOT_FOUND,
        });

      const otpCode = common.generateOTP();
      const otpExpiry = common.getOTPExpiry();

      let user = await DB.user.findOne({ mobileNo });
      console.log("user", user);

      if (user) {
        // Check if user is admin or service provider
        const userRoleDoc = await DB.role.findById(user.roleId);

        if (
          userRoleDoc &&
          (userRoleDoc.name === ROLE.ADMIN ||
            userRoleDoc.name === ROLE.SERVICE_PROVIDER)
        )
          return response.BAD_REQUEST({
            res,
            message:
              "Admin and Service Providers must login with email and password",
          });
        await DB.user.findByIdAndUpdate(user._id, {
          otp: { code: otpCode, expireAt: otpExpiry },
        });
      } else {
        user = await DB.user.create({
          mobileNo,
          roleId: userRole._id,
          otp: { code: otpCode, expireAt: otpExpiry },
        });
      }

      //  await common.generateOTP(); // Implement your OTP sending logic here (e.g., via SMS)
      return response.OK({
        res,
        message: messages.OTP_SENT_SUCCESSFULLY,
        payload: { otp: otpCode },
      });
    } catch (error) {
      logger.error(`SEND OTP ERROR: ${error.message}`);
      return response.INTERNAL_SERVER_ERROR({
        res,
        message: messages.INTERNAL_SERVER_ERROR,
      });
    }
  },

  forgot: async (req, res) => {
    const userExists = await DB.user
      .findOne({ userName: req.body.userName, isActive: true })
      .lean();
    if (!userExists)
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

    const otp = await common.generateOTP();
    // await EMAIL.sendOTP({ userName: req.body.userName, name: userExists.name, otp });
    logger.verbose(
      `[OTP] [ID: ${res.reqId}] [${res.method}] ${
        res.originalUrl
      } [CONTENT: ${JSON.stringify(otp)}]`
    );

    await DB.otp.findOneAndUpdate(
      { userName: req.body.userName },
      { otp: otp },
      { upsert: true, new: true }
    );
    return response.OK({ res, message: messages.FORGOT_PASSWORD_OTP_SENT });
  },

  verifyOtp: async (req, res) => {
    const { mobileNo, otp } = req.body;

    console.log("mobileNo, otp", mobileNo, otp);

    const user = await DB.user
      .findOne({ mobileNo })
      .select("+otp")
      .populate("roleId", "name")
      .lean();
    if (!user)
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

    const verifyOtp = common.verifyOTP(otp, user.otp.code, user.otp.expireAt);
    if (!verifyOtp)
      return response.BAD_REQUEST({ res, message: messages.INVALID_OTP });

    await DB.user.findByIdAndUpdate(user._id, {
      isVerified: true,
      otp: {
        code: null,
        expireAt: null,
      },
    });

    const token = await common.generateToken({
      data: { _id: user._id, role: user.roleId.name },
    });
    return response.OK({
      res,
      message: messages.OTP_VERIFIED,
      payload: {
        _id: user._id,
        mobileNo: user.mobileNo,
        role: user.roleId.name,
        createdAt: user.createdAt,
        token,
      },
    });
  },

  saveUserVehicle: async (req, res) => {
    console.log("req.user", req.user);
    const user = await DB.user.findById(req.user._id);
  
    const vehicleExistsInUser = user.vehicles?.some((vehicle) =>
      vehicle.vehicleTypeId.equals(req.body.vehicleTypeId) &&
      vehicle.brand.equals(req.body.brandId) &&
      vehicle.model.equals(req.body.modelId)
    );

    if (vehicleExistsInUser) {
      return response.DUPLICATE_VALUE({
        res,
        message: "Vehicle already exists for the user",
      });
    }
    
    const userVehicle = {
      vehicleTypeId: req.body.vehicleTypeId,
      brand: req.body.brandId,
      model: req.body.modelId,
    };
    user.vehicles = user.vehicles || [];
    user.vehicles.push(userVehicle);
    await user.save();
    return response.OK({
      res,
      message: "User vehicle saved successfully",
      payload: user,
    });
  },

  setForgotPasswordRequest: async (req, res) => {
    const user = await DB.user
      .findOne({ mobileNo: req.body.mobileNo, isActive: true })
      .populate("roleId", "name")
      .lean();
    if (!user)
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

    // generate token and send to user
    const payload = {
      token: await common.generateToken({
        data: {
          _id: user._id,
          role: user.roleId.name,
          platform: req.body.platform,
          isForgotPasswordRequest: true,
        },
        expiresIn: "5m",
      }),
    };

    await DB.user.findByIdAndUpdate(user._id, {
      isForgotPasswordRequest: true,
    });
    return response.OK({ res, message: messages.SUCCESS, payload });
  },

  resetForgotPassword: async (req, res) => {
    const user = await DB.user.findById(req.user._id);
    if (!user)
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

    if (!user?.isForgotPasswordRequest)
      return response.BAD_REQUEST({
        res,
        message: messages.INVALID_REQUEST_FORGOT_PASSWORD,
      });

    await DB.user.findByIdAndUpdate(req.user._id, {
      password: await common.hashPassword({ password: req.body.password }),
      isForgotPasswordRequest: false,
    });

    // remove all user token
    await DB.userToken.deleteMany({ userId: req.user._id });
    return response.OK({ res, message: messages.PASSWORD_RESET_SUCCESSFULLY });
  },

  changePassword: async (req, res) => {
    const user = await DB.user.findById(req.user._id);
    if (!user)
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

    if (
      !(await common.comparePassword({
        password: req.body.oldPassword,
        hash: user.password,
      }))
    )
      return response.BAD_REQUEST({ res, message: messages.INVALID_PASSWORD });

    await DB.user.findByIdAndUpdate(req.user._id, {
      password: await common.hashPassword({ password: req.body.newPassword }),
    });
    return response.OK({
      res,
      message: messages.PASSWORD_CHANGED_SUCCESSFULLY,
    });
  },

  update: async (req, res) => {
    const user = await DB.user.findById(req.params._id);
    if (!user)
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

    if (
      await DB.user
        .findOne({ _id: { $ne: user._id }, userName: req.body.userName })
        .lean()
    )
      return response.DUPLICATE_VALUE({ res });
    if (req.body.androidFcmToken) {
      req.body.$push = { androidFcmToken: req.body.androidFcmToken };
    }
    if (req.body.iosFcmToken) {
      req.body.$push = req.body.$push
        ? { ...req.body.$push, iosFcmToken: req.body.iosFcmToken }
        : { iosFcmToken: req.body.iosFcmToken };
    }
    let { androidFcmToken, iosFcmToken, ...body } = req.body;
    const updateUser = await DB.user.findByIdAndUpdate(req.params._id, body, {
      new: true,
    });
    return response.OK({
      res,
      message: messages.USER_UPDATED_SUCCESSFULLY,
      payload: updateUser,
    });
  },

  getUser: async (req, res) => {
    let { page, limit, sortBy, sortOrder, search, ...query } = req.query;

    query =
      req.user.roleId.name === ROLE.ADMIN
        ? { ...query }
        : { _id: req.user._id };
    search
      ? (query.$or = [{ userName: { $regex: search, $options: "i" } }])
      : "";

    const data = await DB.user.aggregate([
      {
        $match: query,
      },
      {
        $sort: { [sortBy]: Number(sortOrder) },
      },
      {
        $skip: (page - 1) * limit,
      },
      {
        $limit: limit,
      },
    ]);

    return response.OK({
      res,
      message: messages.USER_FETCHED_SUCCESSFULLY,
      payload: { count: await DB.user.countDocuments(query), data },
    });
  },

  toggleActive: async (req, res) => {
    const user = await DB.user.findById(req.params._id);
    if (!user)
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

    await DB.user.findByIdAndUpdate(
      req.params._id,
      { isActive: !user.isActive },
      { new: true }
    );
    return response.OK({ res, message: messages.USER_DELETED_SUCCESSFULLY });
  },

  deleteUser: async (req, res) => {
    const user = await DB.user.findById(req.params._id);
    if (!user)
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

    await DB.user.findByIdAndUpdate(
      req.params._id,
      { isActive: false },
      { new: true }
    );

    return response.OK({ res, message: messages.USER_DELETED_SUCCESSFULLY });
  },

  permanentDeleteUser: async (req, res) => {
    const user = await DB.user.findById(req.params._id);
    if (!user)
      return response.NOT_FOUND({ res, message: messages.USER_NOT_FOUND });

    await DB.user.findByIdAndDelete(req.params._id);

    return response.OK({ res, message: messages.USER_DELETED_SUCCESSFULLY });
  },
};
