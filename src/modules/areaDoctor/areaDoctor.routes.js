const router = require("express").Router();
const controller = require("./areaDoctor.controller");

const auth = require("../../middleware/auth.middleware");
const role = require("../../middleware/role.middleware");

// Only MARKETING ADMIN
router.post("/", auth, role(["ADMIN", "MARKETING_ADMIN"]), controller.create);

// 🔐 Login
router.post("/login", controller.login);

// Public Routes (No Authentication Required)
router.get("/public", controller.getPublicList);


// Management (ADMIN and MARKETING)
router.get("/", auth, role(["ADMIN", "MARKETING_ADMIN"]), controller.getAll);
router.patch("/:id/status", auth, role(["ADMIN", "MARKETING_ADMIN"]), controller.updateStatus);
router.patch("/:id", auth, role(["ADMIN", "MARKETING_ADMIN"]), controller.updateDetails);

module.exports = router;