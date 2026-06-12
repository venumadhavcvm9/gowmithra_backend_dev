const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const User = sequelize.define("users", {
  full_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  mobile: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },

  state_id: DataTypes.INTEGER,
  district_id: DataTypes.INTEGER,
  mandal_id: DataTypes.INTEGER,
  constituency_id: DataTypes.INTEGER,
  village_id: DataTypes.INTEGER,

  address: DataTypes.TEXT,

  animal: {
    type: DataTypes.STRING,
    allowNull: true
  },

  is_mobile_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  status: {
    type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
    defaultValue: "ACTIVE"
  }
});

module.exports = User;