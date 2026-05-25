const router = require("express").Router();
const controller = require("./medicine.controller");

const auth = require("../../middleware/auth.middleware");
const role = require("../../middleware/role.middleware");

// 🔹 Stock employee
router.post("/", auth, role(["STOCK"]), controller.create);
router.put("/:id", auth, role(["STOCK"]), controller.update);

// 🔹 Toggle active
router.patch("/:id/toggle", auth, role(["STOCK"]), controller.toggleStatus);

// 🔹 Admin / shop
// router.get("/", auth, controller.getAll); only admin
router.get("/user", controller.getForUsers);

// 🔹 Mobile users (public or token based)
router.get("/user", controller.getForUsers);

module.exports = router;