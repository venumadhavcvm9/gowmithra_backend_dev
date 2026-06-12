const { DataTypes } = require("sequelize");
const sequelize = require("../../../config/db");

const PharmacySettlement = sequelize.define(
  "PharmacySettlement",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    settlement_id: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    shop_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "shops", key: "id" }
    },
    sale_title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    receipt_url: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("Pending", "Approved", "Rejected"),
      allowNull: false,
      defaultValue: "Pending",
    },
  },
  {
    tableName: "pharmacy_settlements",
  }
);

module.exports = PharmacySettlement;
