const router = require("express").Router();
const controller = require("./employee.controller");

const auth = require("../../middleware/auth.middleware");
const role = require("../../middleware/role.middleware");

// Only Admin can create employees
router.post("/", auth, role(["ADMIN"]), controller.create);

router.get("/", auth, controller.getAll);

module.exports = router;