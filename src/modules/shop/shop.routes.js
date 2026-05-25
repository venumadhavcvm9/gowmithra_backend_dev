const router = require("express").Router();
const controller = require("./shop.controller");

const auth = require("../../middleware/auth.middleware");
const role = require("../../middleware/role.middleware");

// Only ADMIN can create shop
router.post("/", auth, role(["ADMIN"]), controller.create);

module.exports = router;