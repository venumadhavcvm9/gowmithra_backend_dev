const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const AreaDoctor = sequelize.define(
  "area_doctors",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    // 🔥 Unique Doctor ID (AD0001, AD0002...)
    doctor_id: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    full_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    mobile: {
      type: DataTypes.STRING(15),
      allowNull: false,
    },

    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    aadhaar: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },

    pan: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },

    // 🔐 Login Credentials
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // 🔁 Force password change after first login
    is_password_changed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    // 🔄 Status control
    status: {
      type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
      defaultValue: "ACTIVE",
    },
  },
  {
    timestamps: true,
    tableName: "area_doctors",
  }
);

module.exports = AreaDoctor;