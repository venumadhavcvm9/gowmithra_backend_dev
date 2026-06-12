require("dotenv").config();
const sequelize = require("../config/db");
const Shop = require("../modules/shop/shop.model");
const PharmacyInventory = require("../modules/pharmacy/models/pharmacyInventory.model");
const PharmacySale = require("../modules/pharmacy/models/pharmacySale.model");
const PharmacySettlement = require("../modules/pharmacy/models/pharmacySettlement.model");
const PharmacyReturn = require("../modules/pharmacy/models/pharmacyReturn.model");

async function safeMigrate() {
  console.log("Starting Safe Multi-Tenant Pharmacy Migration...");

  try {
    await sequelize.authenticate();
    console.log("Database connected.");

    // STEP 1: Sync the models.
    // Because shop_id has allowNull: true, this will NOT crash.
    console.log("Syncing database schema (altering tables)...");
    await sequelize.sync({ alter: true });
    console.log("Schema sync successful!");

    // STEP 2: Safe Data Migration within a transaction
    console.log("Starting data migration transaction...");
    const t = await sequelize.transaction();

    try {
      // Find or create a default Master Pharmacy
      let defaultShop = await Shop.findOne({ where: { username: "master_pharmacy" }, transaction: t });
      
      if (!defaultShop) {
        console.log("No master shop found. Creating 'master_pharmacy'...");
        const bcrypt = require("bcryptjs");
        const hashedPassword = await bcrypt.hash("master123", 10);
        
        defaultShop = await Shop.create({
          shop_id: "SHOP-MASTER",
          name: "Master Pharmacy",
          username: "master_pharmacy",
          password: hashedPassword,
          shop_type: "PHARMACY"
        }, { transaction: t });
      } else {
        console.log("Master shop 'master_pharmacy' already exists.");
      }

      console.log(`Using Shop ID ${defaultShop.id} for existing data...`);

      // Update orphaned data safely
      await PharmacyInventory.update({ shop_id: defaultShop.id }, { where: { shop_id: null }, transaction: t });
      await PharmacySale.update({ shop_id: defaultShop.id }, { where: { shop_id: null }, transaction: t });
      await PharmacySettlement.update({ shop_id: defaultShop.id }, { where: { shop_id: null }, transaction: t });
      await PharmacyReturn.update({ shop_id: defaultShop.id }, { where: { shop_id: null }, transaction: t });

      await t.commit();
      console.log("✅ Data migration successful! All existing data safely assigned to Master Pharmacy.");
    } catch (err) {
      console.error("❌ Data migration failed! Rolling back data changes...", err.message);
      await t.rollback();
    }

  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    process.exit();
  }
}

safeMigrate();
