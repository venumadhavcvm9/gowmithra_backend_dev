const router = require("express").Router();
const controller = require("./medicine.controller");

const auth = require("../../middleware/auth.middleware");
const role = require("../../middleware/role.middleware");

// 🔹 Admin / Stock employee
router.post("/", auth, role(["STOCK", "ADMIN"]), controller.create);
router.patch("/:id", auth, role(["STOCK", "ADMIN"]), controller.update);
router.put("/:id", auth, role(["STOCK", "ADMIN"]), controller.update);

// 🔹 Toggle active
router.patch("/:id/toggle", auth, role(["STOCK", "ADMIN"]), controller.toggleStatus);

// 🔹 Admin / shop
router.get("/", auth, controller.getAll); // only admin

// 🔹 Mobile users (public or token based)
router.get("/user", controller.getForUsers);

module.exports = router;