const express = require("express");
const router = express.Router();
const controller = require("./user.controller");
const auth = require("../../middleware/auth.middleware");

router.post("/check-mobile", controller.checkMobile);
router.post("/send-otp", controller.sendOtp);
router.post("/verify-otp", controller.verifyOtp);
router.post("/register", controller.register);
router.post("/login", controller.login);
router.patch("/profile", auth, controller.updateProfile);

module.exports = router;