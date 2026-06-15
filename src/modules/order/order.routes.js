const router = require("express").Router();
const controller = require("./order.controller");
const auth = require("../../middleware/auth.middleware");
const role = require("../../middleware/role.middleware");

// All order routes require authentication
router.use(auth);

// 🔹 Customer checkout and placement routes
router.post("/checkout-summary", role(["USER"]), controller.getCheckoutSummary);
router.post("/", role(["USER"]), controller.createOrder);
router.get("/my-orders", role(["USER"]), controller.getMyOrders);
router.post("/:id/cancel", role(["USER", "ADMIN", "STOCK"]), controller.cancelOrder);
router.patch("/:id/prescription", role(["USER"]), controller.updatePrescription);

// 🔹 Admin & Stock Employee management routes
router.get("/", role(["ADMIN", "STOCK", "MARKETING"]), controller.getAllOrders);
router.patch("/:id/status", role(["ADMIN", "STOCK"]), controller.updateOrderStatus);
router.patch("/:id/payment", role(["ADMIN"]), controller.updatePaymentStatus);
router.patch("/:id/review-prescription", role(["ADMIN", "STOCK"]), controller.reviewPrescriptionOrder);

// 🔹 Get specific order details (placed below static paths to avoid pattern collision)
router.get("/:id", controller.getOrderDetails);

module.exports = router;
