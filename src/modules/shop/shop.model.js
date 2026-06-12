const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const Shop = sequelize.define("Shop", {
  shop_id: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  name: DataTypes.STRING,
  contact_number: DataTypes.STRING,
  username: {
    type: DataTypes.STRING,
    unique: true,
  },
  password: DataTypes.STRING,

  state_id: DataTypes.INTEGER,
  district_id: DataTypes.INTEGER,
  constituency_id: DataTypes.INTEGER,
  mandal_id: DataTypes.INTEGER,
  shop_type: {
    type: DataTypes.ENUM("STANDARD", "PHARMACY"),
    defaultValue: "STANDARD"
  }
}, {
  tableName: "shops",
});

module.exports = Shop;