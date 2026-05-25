const router = require("express").Router();
const controller = require("./location.controller");

// Public APIs (no auth needed)
router.get("/states", controller.getStates);
router.get("/districts", controller.getDistricts);
router.get("/mandals", controller.getMandals);
router.get("/constituencies", controller.getConstituencies);
router.get("/villages", controller.getVillages);

module.exports = router;