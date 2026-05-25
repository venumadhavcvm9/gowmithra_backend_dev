const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const Employee = sequelize.define("Employee", {
  name: DataTypes.STRING,
  email: DataTypes.STRING,
  password: DataTypes.STRING,
  role: DataTypes.STRING,
}, {
  tableName: "employees", // 🔥 VERY IMPORTANT
});

module.exports = Employee;