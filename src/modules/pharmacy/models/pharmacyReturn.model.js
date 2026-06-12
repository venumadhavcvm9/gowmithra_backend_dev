const { DataTypes } = require("sequelize");
const sequelize = require("../../../config/db");

const PharmacyReturn = sequelize.define(
  "PharmacyReturn",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    return_id: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    shop_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "shops", key: "id" }
    },
    sale_id: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    customer_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    product_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    refund_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("Pending", "Completed"),
      allowNull: false,
      defaultValue: "Completed",
    },
  },
  {
    tableName: "pharmacy_returns",
  }
);

module.exports = PharmacyReturn;
