const service = require("./order.service");

// ─────────────────────────────────────────────
// Consistent response helpers
// ─────────────────────────────────────────────
const ok = (res, data, statusCode = 200) => res.status(statusCode).json({ success: true, data });
const created = (res, data) => ok(res, data, 201);
const msg = (res, message, data = null) => res.json({ success: true, message, ...(data && { data }) });

// ─────────────────────────────────────────────
// 🔹 GET /checkout-summary
// ─────────────────────────────────────────────
exports.getCheckoutSummary = async (req, res, next) => {
  try {
    const { items } = req.body;
    const result = await service.checkoutSummary(items);
    ok(res, result);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// 🔹 POST /
// FIXED: whitelist fields instead of passing raw req.body
// ─────────────────────────────────────────────
exports.createOrder = async (req, res, next) => {
  try {
    const { full_name, mobile, address, items, payment_mode, prescription_image } = req.body;

    const result = await service.createOrder(
      { full_name, mobile, address, items, payment_mode, prescription_image },
      req.user
    );

    created(res, result);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// 🔹 GET /my-orders
// ─────────────────────────────────────────────
exports.getMyOrders = async (req, res, next) => {
  try {
    const pagination = {
      page: req.query.page || null,
      limit: req.query.limit || null,
      offset: req.query.offset || null,
      status: req.query.status || null
    };

    const result = await service.getMyOrders(req.user.id, pagination);
    ok(res, result);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// 🔹 GET /:id
// ─────────────────────────────────────────────
exports.getOrderDetails = async (req, res, next) => {
  try {
    const result = await service.getOrderDetails(req.params.id, req.user);
    ok(res, result);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// 🔹 PATCH /:id/cancel
// ─────────────────────────────────────────────
exports.cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const result = await service.cancelOrder(req.params.id, req.user, reason);
    msg(res, "Order cancelled successfully", result);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// 🔹 GET /  (Admin/Staff/Shop)
// FIXED: coerce shop_id and user_id to integers; pass page/limit for pagination
// ─────────────────────────────────────────────
exports.getAllOrders = async (req, res, next) => {
  try {
    const filters = {
      order_status: req.query.order_status || null,
      payment_status: req.query.payment_status || null,
      shop_id: req.query.shop_id || null,
      user_id: req.query.user_id || null,
      page: req.query.page || 1,
      limit: req.query.limit || 20
    };

    const result = await service.getAllOrders(filters);
    ok(res, result);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// 🔹 PATCH /:id/status  (Admin/Staff)
// ─────────────────────────────────────────────
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, shop_id } = req.body;
    const result = await service.updateOrderStatus(req.params.id, status, shop_id);
    msg(res, "Order status updated successfully", result);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// 🔹 PATCH /:id/payment  (Admin only)
// ─────────────────────────────────────────────
exports.updatePaymentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const result = await service.updatePaymentStatus(req.params.id, status);
    msg(res, "Payment status updated successfully", result);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// 🔹 PATCH /:id/prescription (Customer)
// ─────────────────────────────────────────────
exports.updatePrescription = async (req, res, next) => {
  try {
    const { prescription_image } = req.body;
    if (!prescription_image) {
      return msg(res, "Prescription image is required", null, 400);
    }
    const result = await service.updatePrescriptionImage(req.params.id, req.user, prescription_image);
    msg(res, "Prescription updated successfully", result);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
// 🔹 PATCH /:id/review-prescription (Admin/Staff)
// ─────────────────────────────────────────────
exports.reviewPrescriptionOrder = async (req, res, next) => {
  try {
    const { items, shop_id } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return msg(res, "Items array is required for prescription review", null, 400);
    }
    const result = await service.reviewPrescription(req.params.id, items, shop_id);
    msg(res, "Prescription reviewed and order accepted successfully", result);
  } catch (err) {
    next(err);
  }
};