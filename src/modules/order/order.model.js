const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const Order = sequelize.define(
  "Order",
  {
    order_id: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },

    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "users", key: "id" }
    },

    full_name: {
      type: DataTypes.STRING,
      allowNull: false
    },

    mobile: {
      type: DataTypes.STRING,
      allowNull: false
    },

    address: {
      type: DataTypes.TEXT,
      allowNull: false
    },

    items: {
      type: DataTypes.JSON,
      allowNull: false
    },

    // FIXED: DECIMAL instead of FLOAT to avoid floating-point precision issues with money
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },

    payment_mode: {
      type: DataTypes.ENUM("COD", "ONLINE"),
      allowNull: false,
      defaultValue: "COD"
    },

    // ADDED: REFUND_PENDING to support cancellation of paid orders
    payment_status: {
      type: DataTypes.ENUM("PENDING", "PAID", "FAILED", "REFUND_PENDING"),
      allowNull: false,
      defaultValue: "PENDING"
    },

    order_status: {
      type: DataTypes.ENUM(
        "PENDING",
        "ACCEPTED",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED"
      ),
      allowNull: false,
      defaultValue: "PENDING"
    },

    prescription_image: {
      type: DataTypes.TEXT("long"),
      allowNull: true
    },

    shop_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "shops", key: "id" }
    },

    cancellation_reason: {
      type: DataTypes.STRING,
      allowNull: true
    }
  },
  {
    tableName: "orders",

    // ADDED: Soft deletes — orders should never be hard-deleted
    paranoid: true,

    // ADDED: Indexes for common query patterns
    indexes: [
      { fields: ["user_id"] },
      { fields: ["shop_id"] },
      { fields: ["order_status"] },
      { fields: ["payment_status"] },
      { fields: ["createdAt"] }
    ]
  }
);

module.exports = Order;