const router = require("express").Router();
const controller = require("./dashboard.controller");

router.get("/", controller.getDashboardData);

module.exports = router;