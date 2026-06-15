const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const InventoryLedger = sequelize.define(
  "InventoryLedger",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    medicine_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "medicines", key: "id" },
    },
    from_shop_id: {
      type: DataTypes.INTEGER,
      allowNull: true, // Null = Central Agency or Vendor
      references: { model: "shops", key: "id" },
    },
    to_shop_id: {
      type: DataTypes.INTEGER,
      allowNull: true, // Null = Central Agency or External Customer
      references: { model: "shops", key: "id" },
    },
    transaction_type: {
      type: DataTypes.ENUM("INWARD", "TRANSFER_TO_SHOP", "ORDER_FULFILLMENT", "ADJUSTMENT", "RETURN"),
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    batch_number: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    reference_id: {
      type: DataTypes.STRING,
      allowNull: true, // Order ID or Invoice number
    },
    notes: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    performed_by: {
      type: DataTypes.INTEGER,
      allowNull: true, // User ID who performed the action
    }
  },
  {
    tableName: "inventory_ledgers",
    indexes: [
      { fields: ["medicine_id"] },
      { fields: ["from_shop_id"] },
      { fields: ["to_shop_id"] },
      { fields: ["transaction_type"] },
      { fields: ["batch_number"] },
      { fields: ["createdAt"] },
    ],
  }
);

const Medicine = require("../medicine/medicine.model");
const Shop = require("../shop/shop.model");

InventoryLedger.belongsTo(Medicine, { as: "medicine", foreignKey: "medicine_id" });
InventoryLedger.belongsTo(Shop, { as: "from_shop", foreignKey: "from_shop_id" });
InventoryLedger.belongsTo(Shop, { as: "to_shop", foreignKey: "to_shop_id" });

module.exports = InventoryLedger;
