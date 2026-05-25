const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const AreaDoctorVillage = sequelize.define("area_doctor_villages", {
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  village_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  timestamps: false
});

module.exports = AreaDoctorVillage;