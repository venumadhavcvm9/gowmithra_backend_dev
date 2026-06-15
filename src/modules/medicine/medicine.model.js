const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db");

const Medicine = sequelize.define("medicines", {
  medicine_id: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },

  name: {
    type: DataTypes.STRING,
    allowNull: false
  },

  price: {
    type: DataTypes.FLOAT,
    allowNull: false
  },

  batch_number: DataTypes.STRING,
  mfg_date: DataTypes.DATE,
  exp_date: DataTypes.DATE,
  thumbnail: DataTypes.STRING,

  requires_prescription: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },

  // ✅ ADD THIS
  category: {
    type: DataTypes.ENUM("Supplements", "First Aid", "Feed additives"),
    allowNull: false
  },

  sub_category: {
    type: DataTypes.ENUM("Powder", "injection", "tablet", "syrup"),
    allowNull: false
  },

  type: {
    type: DataTypes.ENUM(
      "ANTIBIOTIC",
      "INJECTABLE",
      "HORMONAL",
      "STRONG_ANTIPARASITIC",
      "VACCINE",
      "DEWORMER",
      "ECTOPARASITE",
      "SUPPLEMENT",
      "TOPICAL",
      "FEED_ADDITIVE"
    )
  },

  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },

  show_to_users: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },

  show_to_shops: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },

  show_to_vendors: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },

  reorder_level: {
    type: DataTypes.INTEGER,
    defaultValue: 10
  },

  created_by: DataTypes.INTEGER

}, {
  tableName: "medicines"
});

module.exports = Medicine;