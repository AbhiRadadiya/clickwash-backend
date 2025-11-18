const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { logger } = require("../helpers");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      sparse: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email",
      ],
    },
    mobileNo: {
      type: String,
      unique: true,
    },
    password: {
      type: String,
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },
    otp: {
      code: {
        type: String,
        select: false,
      },
      expiresAt: {
        type: Date,
        select: false,
      },
    },
    role: {
      type: mongoose.Schema.Types.String,
      ref: "role",
      required: true,
    },
    profileImage: {
      type: String,
      default: "",
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      coordinates: {
        latitude: Number,
        longitude: Number,
      },
    },
    // Customer vehicle information
    customerVehicle: {
      vehicleType: {
        type: String,
        enum: ["four_wheeler", "bike"],
      },
      brand: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "vehicleBrand",
      },
      model: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "vehicleModel",
      },
    },
    // Service Provider specific fields
    vehicleInfo: {
      vehicleNumber: String,
      vehicleType: String,
    },
    documents: {
      idProof: String,
      drivingLicense: String,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rating: {
      average: {
        type: Number,
        default: 0,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Encrypt password before saving (only if password exists and is modified)
userSchema.pre("save", async function (next) {
  try {
    if (!this.password || !this.isModified("password")) {
      return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    logger.error(`PRE SAVE ERROR: ${error}`);
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Remove password from JSON output
userSchema.set("toJSON", {
  transform: function (doc, ret, opt) {
    delete ret["password"];
    return ret;
  },
});

module.exports = mongoose.model("user", userSchema, "user");
