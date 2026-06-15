const express = require("express");
const router = express.Router();
const inventoryController = require("./inventory.controller");
const auth = require("../../middleware/auth.middleware");
const role = require("../../middleware/role.middleware");

// Protect all routes
router.use(auth);

// Admin-only routes for modifications
router.post("/inward", role(["ADMIN", "MASTER_ADMIN"]), inventoryController.addInwardStock);
router.post("/transfer", role(["ADMIN", "MASTER_ADMIN"]), inventoryController.transferStockToShop);

// Read routes - Admin and Shop managers can view
router.get("/agency", role(["ADMIN", "MASTER_ADMIN", "SHOP_MANAGER"]), inventoryController.getAgencyStock);
router.get("/shops", role(["ADMIN", "MASTER_ADMIN", "SHOP_MANAGER"]), inventoryController.getShopStock);
router.get("/ledger", role(["ADMIN", "MASTER_ADMIN", "SHOP_MANAGER"]), inventoryController.getLedger);

module.exports = router;
