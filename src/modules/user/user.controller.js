const bcrypt = require("bcryptjs");
const User = require("./user.model");
const OTP = require("./otp.model");
const jwt = require("../../utils/jwt");


// ===================== SEND OTP =====================
exports.sendOtp = async (req, res, next) => {
  try {
    const { mobile } = req.body;

    const otp = Math.floor(100000 + Math.random() * 900000);

    await OTP.create({
      mobile,
      otp,
      expires_at: new Date(Date.now() + 5 * 60 * 1000)
    });

    res.json({
      message: "OTP sent",
      otp // ⚠️ remove in production
    });
  } catch (err) {
    next(err);
  }
};


// ===================== VERIFY OTP =====================
exports.verifyOtp = async (req, res, next) => {
  try {
    const { mobile, otp } = req.body;

    const record = await OTP.findOne({
      where: { mobile, otp, is_used: false },
      order: [["id", "DESC"]]
    });

    if (!record) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > record.expires_at) {
      return res.status(400).json({ message: "OTP expired" });
    }

    record.is_used = true;
    await record.save();

    res.json({ message: "OTP verified" });
  } catch (err) {
    next(err);
  }
};


// ===================== REGISTER =====================
exports.register = async (req, res, next) => {
  try {
    const {
      full_name,
      mobile,
      password,
      state_id,
      district_id,
      mandal_id,
      constituency_id,
      village_id,
      address
    } = req.body;

    const existing = await User.findOne({ where: { mobile } });

    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      full_name,
      mobile,
      password: hashedPassword,
      state_id,
      district_id,
      mandal_id,
      constituency_id,
      village_id,
      address,
      is_mobile_verified: true
    });

    const userResponse = user.toJSON();
    delete userResponse.password;

    res.json({
      message: "User registered successfully",
      user: userResponse
    });
  } catch (err) {
    next(err);
  }
};


// ===================== LOGIN =====================
exports.login = async (req, res, next) => {
  try {
    const { mobile, password } = req.body;

    const user = await User.findOne({ where: { mobile } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.generateToken({
      id: user.id,
      role: "USER"
    });

    // Store JWT token in secure HTTP-only cookie
    jwt.setTokenCookie(res, token);

    const userResponse = user.toJSON();
    delete userResponse.password;

    res.json({
      message: "Login successful",
      // token,
      user: userResponse
    });
  } catch (err) {
    next(err);
  }
};


// ===================== CHECK MOBILE =====================
exports.checkMobile = async (req, res) => {
  try {
    const { mobile } = req.body;
    if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
      return res.status(400).json({ success: false, message: "Valid mobile number is required" });
    }

    const user = await User.findOne({ where: { mobile } });
    if (user) {
      return res.status(409).json({ success: false, message: "Mobile number is already registered" });
    }

    return res.status(200).json({ success: true, message: "Mobile number is available" });

  } catch (err) {
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};


// ===================== UPDATE PROFILE =====================
exports.updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { full_name, address, animal } = req.body;

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update only permitted fields
    if (full_name !== undefined) user.full_name = full_name;
    if (address !== undefined) user.address = address;
    if (animal !== undefined) user.animal = animal;

    await user.save();

    const updatedUser = user.toJSON();
    delete updatedUser.password;

    res.json({
      message: "Profile updated successfully",
      user: updatedUser
    });
  } catch (err) {
    next(err);
  }
};