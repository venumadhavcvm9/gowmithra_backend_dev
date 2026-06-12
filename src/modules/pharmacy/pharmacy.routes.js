const express = require("express");
const router = express.Router();
const pharmacyController = require("./pharmacy.controller");
const auth = require("../../middleware/auth.middleware");
const role = require("../../middleware/role.middleware");

router.use(auth, role(["PHARMACY_OWNER", "ADMIN"]));

// Inventory
router.get("/inventory", pharmacyController.getInventory);
router.put("/inventory/:id", pharmacyController.updateStock);

// Users
router.get("/users/mobile/:mobile", pharmacyController.getUserByMobile);

// Sales
router.get("/sales", pharmacyController.getSales);
router.post("/checkout", pharmacyController.checkout);

// Settlements
router.get("/settlements", pharmacyController.getSettlements);
router.post("/settlements", pharmacyController.createSettlement);
router.put("/settlements/:id/status", pharmacyController.updateSettlementStatus);

// Returns
router.get("/returns", pharmacyController.getReturns);
router.post("/returns", pharmacyController.createReturn);

module.exports = router;
