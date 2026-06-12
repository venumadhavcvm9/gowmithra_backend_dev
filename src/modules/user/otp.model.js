const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const OTP = sequelize.define("otp_verifications", {
  mobile: DataTypes.STRING,
  otp: DataTypes.STRING,
  expires_at: DataTypes.DATE,
  is_used: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  timestamps: false
});

module.exports = OTP;