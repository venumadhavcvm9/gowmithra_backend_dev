const router = require("express").Router();
const controller = require("./shop.controller");

const auth = require("../../middleware/auth.middleware");
const role = require("../../middleware/role.middleware");

// Only ADMIN can create shop
router.post("/", auth, role(["ADMIN", "MASTER_ADMIN"]), controller.create);
router.get("/", auth, controller.getAll);

// Shop Login
router.post("/login", controller.login);

// Get list of shops (ADMIN and MARKETING)
router.get("/", auth, role(["ADMIN", "MARKETING_ADMIN"]), controller.getAll);

module.exports = router;