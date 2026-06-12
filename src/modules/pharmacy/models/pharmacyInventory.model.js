const { DataTypes } = require("sequelize");
const sequelize = require("../../../config/db");

const PharmacyInventory = sequelize.define(
  "PharmacyInventory",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    medicine_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      // Foreign key to medicines.id
    },
    shop_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "shops", key: "id" }
    },
    stock: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    tableName: "pharmacy_inventory",
  }
);

module.exports = PharmacyInventory;
