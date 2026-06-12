const { DataTypes } = require("sequelize");
const sequelize = require("../../../config/db");

const PharmacySale = sequelize.define(
  "PharmacySale",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    transaction_id: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    shop_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "shops", key: "id" }
    },
    customer_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    customer_phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    items: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    payment_mode: {
      type: DataTypes.ENUM("Cash", "UPI", "Card"),
      allowNull: false,
      defaultValue: "Cash",
    },
  },
  {
    tableName: "pharmacy_sales",
  }
);

module.exports = PharmacySale;
