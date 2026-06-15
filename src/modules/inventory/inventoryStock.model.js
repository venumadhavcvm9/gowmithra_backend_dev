const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const InventoryStock = sequelize.define(
  "InventoryStock",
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
    shop_id: {
      // Null means it's Central Agency stock
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "shops", key: "id" },
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    batch_number: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    expiry_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
  },
  {
    tableName: "inventory_stocks",
    indexes: [
      { fields: ["medicine_id"] },
      { fields: ["shop_id"] },
      { fields: ["batch_number"] },
      // Unique combination so we don't have multiple rows for the same batch at the same location
      { unique: true, fields: ["medicine_id", "shop_id", "batch_number"] }
    ],
  }
);

const Medicine = require("../medicine/medicine.model");
const Shop = require("../shop/shop.model");

InventoryStock.belongsTo(Medicine, { as: "medicine", foreignKey: "medicine_id" });
InventoryStock.belongsTo(Shop, { as: "shop", foreignKey: "shop_id" });

module.exports = InventoryStock;
