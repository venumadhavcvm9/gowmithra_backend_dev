const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const ShopVillage = sequelize.define("shop_villages", {
  shop_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  village_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  timestamps: false  // 🔥 IMPORTANT
});

module.exports = ShopVillage;