const router = require("express").Router();
const controller = require("./admin.controller");
const auth = require("../../middleware/auth.middleware");
const role = require("../../middleware/role.middleware");

// 🔐 Authenticate all routes
router.use(auth);

// Dashboard Stats (ADMIN only)
router.get("/dashboard/stats", role(["ADMIN"]), controller.getDashboardStats);

// Team / Employee Management (ADMIN only)
router.get("/employees", role(["ADMIN"]), controller.getEmployees);
router.post("/employees", role(["ADMIN"]), controller.createEmployee);
router.patch("/employees/:id/status", role(["ADMIN"]), controller.updateEmployeeStatus);
router.patch("/employees/:id", role(["ADMIN"]), controller.updateEmployee);

// Users / Customers Management (ADMIN and MARKETING)
router.get("/users", role(["ADMIN", "MARKETING"]), controller.getUsers);

module.exports = router;
