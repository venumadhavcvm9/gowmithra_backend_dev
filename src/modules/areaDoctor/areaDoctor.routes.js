const router = require("express").Router();
const controller = require("./areaDoctor.controller");

const auth = require("../../middleware/auth.middleware");
const role = require("../../middleware/role.middleware");

// Only MARKETING ADMIN
router.post("/", auth, role(["ADMIN", "MARKETING_ADMIN"]), controller.create);

module.exports = router;

// 🔐 Login
router.post("/login", controller.login);

module.exports = router;