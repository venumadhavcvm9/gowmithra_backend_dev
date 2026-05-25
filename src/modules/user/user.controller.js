const bcrypt = require("bcryptjs");
const User = require("./user.model");
const OTP = require("./otp.model");
const jwt = require("../../utils/jwt");


// ===================== SEND OTP =====================
exports.sendOtp = async (req, res) => {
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
};


// ===================== VERIFY OTP =====================
exports.verifyOtp = async (req, res) => {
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
};


// ===================== REGISTER =====================
exports.register = async (req, res) => {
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

  res.json({
    message: "User registered successfully",
    user
  });
};


// ===================== LOGIN =====================
exports.login = async (req, res) => {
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

  res.json({
    message: "Login successful",
    token,
    user
  });
};