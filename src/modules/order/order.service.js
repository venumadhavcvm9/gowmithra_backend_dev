const Order = require("./order.model");
const Medicine = require("../medicine/medicine.model");
const User = require("../user/user.model");
const sequelize = require("../../config/db");
const { Op } = require("sequelize");
const inventoryService = require("../inventory/inventory.service");

// ─────────────────────────────────────────────
// State machine: defines which transitions are legal
// ─────────────────────────────────────────────
const VALID_TRANSITIONS = {
  PENDING: ["ACCEPTED", "CANCELLED"],
  ACCEPTED: ["OUT_FOR_DELIVERY", "CANCELLED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: []
};

// Non-cancellable states for customer-side cancellation
const NON_CANCELLABLE_STATES = ["OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];

// ─────────────────────────────────────────────
// Helper: build a structured error
// ─────────────────────────────────────────────
const makeError = (message, statusCode = 400) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// Helper: find order by custom order_id string or database id integer
const findOrder = async (identifier) => {
  if (!identifier) return null;
  const isNumeric = /^\d+$/.test(identifier);

  return await Order.findOne({
    where: {
      [Op.or]: [
        { order_id: identifier },
        ...(isNumeric ? [{ id: parseInt(identifier, 10) }] : [])
      ]
    }
  });
};

// ─────────────────────────────────────────────
// 🔹 Checkout Summary (Validation + Pricing)
// FIXED: extracted as a standalone function so createOrder
//        can call it directly without `this` context issues
// ─────────────────────────────────────────────
const checkoutSummary = async (items) => {
  if (!items || !Array.isArray(items) || items.length === 0) {
    throw makeError("Items array is required");
  }

  const itemIds = items.map((item) => item.id || item.medicine_id);

  const medicines = await Medicine.findAll({
    where: {
      [Op.or]: [{ id: itemIds }, { medicine_id: itemIds }],
      is_active: true
    }
  });

  // Build a map keyed by both numeric id and medicine_id string
  const medicineMap = new Map();
  medicines.forEach((m) => {
    medicineMap.set(m.id.toString(), m);
    medicineMap.set(m.medicine_id, m);
  });

  let totalAmount = 0;
  let requiresPrescription = false;
  const processedItems = [];

  for (const item of items) {
    const identifier = (item.id || item.medicine_id)?.toString();
    const dbMedicine = medicineMap.get(identifier);

    if (!dbMedicine) {
      throw makeError(`Medicine with ID ${identifier} not found or is inactive`);
    }

    const qty = parseInt(item.quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      throw makeError(`Invalid quantity for medicine ${dbMedicine.name}`);
    }

    const subtotal = parseFloat((dbMedicine.price * qty).toFixed(2));
    totalAmount += subtotal;

    if (dbMedicine.requires_prescription) {
      requiresPrescription = true;
    }

    processedItems.push({
      medicine_id: dbMedicine.medicine_id,
      id: dbMedicine.id,
      name: dbMedicine.name,
      price: parseFloat(dbMedicine.price),
      quantity: qty,
      subtotal,
      requires_prescription: dbMedicine.requires_prescription
    });
  }

  return {
    items: processedItems,
    total_amount: parseFloat(totalAmount.toFixed(2)),
    requires_prescription: requiresPrescription
  };
};

// ─────────────────────────────────────────────
// 🔹 Create Order
// FIXED: uses DB transaction to ensure atomicity
// FIXED: calls checkoutSummary directly (not via `this`)
// ─────────────────────────────────────────────
const createOrder = async (data, user) => {
  const { full_name, mobile, address, items, payment_mode, prescription_image } = data;

  // Fetch logged-in user's profile details
  const dbUser = await User.findByPk(user.id);
  if (!dbUser) {
    throw makeError("User profile not found", 404);
  }

  // Default to registered profile details if not explicitly provided in the request body
  const finalFullName = full_name || dbUser.full_name;
  const finalMobile = mobile || dbUser.mobile;
  const finalAddress = address || dbUser.address;

  if (!finalFullName || !finalMobile || !finalAddress) {
    throw makeError("Recipient name, mobile, and address are required (neither provided in request nor present on profile)", 400);
  }

  let summary = { items: [], total_amount: 0, requires_prescription: false };
  if (items && Array.isArray(items) && items.length > 0) {
    summary = await checkoutSummary(items);
  }

  // If there are no items, it MUST have a prescription image
  if (summary.items.length === 0 && !prescription_image) {
    throw makeError("You must either select medicines or upload a prescription image to place an order.", 400);
  }

  if (summary.requires_prescription && !prescription_image) {
    throw makeError(
      "Prescription image is required for this order as it contains prescription-only medicines"
    );
  }

  // Generate a unique customer-facing order ID (e.g. GMORD00001)
  const order_id = await generateOrderId();

  // ADDED: wrap in a transaction — if create fails, nothing is persisted
  const t = await sequelize.transaction();

  try {
    const order = await Order.create(
      {
        order_id,
        user_id: user.id,
        full_name: finalFullName,
        mobile: finalMobile,
        address: finalAddress,
        items: summary.items,
        total_amount: summary.total_amount,
        payment_mode: payment_mode || "COD",
        payment_status: "PENDING",
        order_status: "PENDING",
        prescription_image: (summary.requires_prescription || summary.items.length === 0) ? prescription_image : null
      },
      { transaction: t }
    );

    await t.commit();
    return order;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ─────────────────────────────────────────────
// 🔹 Get My Orders (Customer)
// ─────────────────────────────────────────────
const getMyOrders = async (userId, pagination = {}) => {
  const limit = Math.min(100, Math.max(1, parseInt(pagination.limit || 10, 10)));

  let offset = 0;
  let page = 1;

  if (pagination.offset !== null && pagination.offset !== undefined) {
    offset = Math.max(0, parseInt(pagination.offset, 10));
    page = Math.floor(offset / limit) + 1;
  } else {
    page = Math.max(1, parseInt(pagination.page || 1, 10));
    offset = (page - 1) * limit;
  }

  const whereClause = { user_id: userId };

  if (pagination.status === "ongoing") {
    whereClause.order_status = {
      [Op.in]: ["PENDING", "ACCEPTED", "OUT_FOR_DELIVERY", "PLACED", "SHIPPED"]
    };
    whereClause.prescription_image = null; // Sequelize handles this as IS NULL
  } else if (pagination.status === "completed") {
    whereClause.order_status = {
      [Op.in]: ["DELIVERED", "CANCELLED"]
    };
  } else if (pagination.status === "prescription") {
    whereClause.prescription_image = { [Op.not]: null };
    whereClause.order_status = {
      [Op.in]: ["PENDING", "ACCEPTED", "OUT_FOR_DELIVERY", "PLACED", "SHIPPED"]
    };
  }

  const { count, rows } = await Order.findAndCountAll({
    where: whereClause,
    order: [["createdAt", "DESC"]],
    limit,
    offset
  });

  return {
    total: count,
    page,
    limit,
    totalPages: Math.ceil(count / limit),
    orders: rows
  };
};

// ─────────────────────────────────────────────
// 🔹 Get Order Details
// ─────────────────────────────────────────────
const getOrderDetails = async (orderId, user) => {
  const order = await findOrder(orderId);

  if (!order) {
    throw makeError("Order not found", 404);
  }

  if (user.role === "USER" && order.user_id !== user.id) {
    throw makeError("Access denied", 403);
  }

  return order;
};

// ─────────────────────────────────────────────
// 🔹 Cancel Order (Customer or Admin)
// ADDED: refund flag when a paid order is cancelled
// ─────────────────────────────────────────────
const cancelOrder = async (orderId, user, reason) => {
  const order = await findOrder(orderId);

  if (!order) {
    throw makeError("Order not found", 404);
  }

  if (user.role === "USER" && order.user_id !== user.id) {
    throw makeError("Access denied", 403);
  }

  if (NON_CANCELLABLE_STATES.includes(order.order_status)) {
    throw makeError(
      `Order cannot be cancelled as it is already ${order.order_status.toLowerCase().replace(/_/g, " ")}`
    );
  }

  order.order_status = "CANCELLED";
  order.cancellation_reason = reason || "Cancelled by user";

  // ADDED: flag paid orders for refund instead of silently cancelling
  if (order.payment_status === "PAID") {
    order.payment_status = "REFUND_PENDING";
  }

  await order.save();
  return order;
};

// ─────────────────────────────────────────────
// 🔹 Update Prescription Image (Customer)
// ─────────────────────────────────────────────
const updatePrescriptionImage = async (orderId, user, prescriptionImage) => {
  const order = await findOrder(orderId);

  if (!order) {
    throw makeError("Order not found", 404);
  }

  if (user.role === "USER" && order.user_id !== user.id) {
    throw makeError("Access denied", 403);
  }

  if (order.order_status !== "PENDING") {
    throw makeError("Prescription can only be updated while the order is pending pharmacist review");
  }

  order.prescription_image = prescriptionImage;
  await order.save();
  return order;
};

// ─────────────────────────────────────────────
// 🔹 Review Prescription (Admin/Pharmacist)
// ADDED: Allows admin to set items/total from a prescription and accept it
// ─────────────────────────────────────────────
const reviewPrescription = async (orderId, items, shopId) => {
  const order = await findOrder(orderId);

  if (!order) {
    throw makeError("Order not found", 404);
  }

  if (order.order_status !== "PENDING") {
    throw makeError(`Order is already ${order.order_status} and cannot be reviewed again`);
  }

  if (!order.prescription_image) {
    throw makeError("Order does not have a prescription to review");
  }

  const t = await sequelize.transaction();

  try {
    const summary = await checkoutSummary(items);

    order.items = summary.items;
    order.total_amount = summary.total_amount;
    order.order_status = "ACCEPTED";
    
    if (shopId) {
      order.shop_id = parseInt(shopId, 10);
    }

    // Deduct stock before saving
    await inventoryService.deductStockForOrder(summary.items, order.shop_id, order.order_id, null, t);

    await order.save({ transaction: t });
    await t.commit();
    return order;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

// ─────────────────────────────────────────────
// 🔹 Get All Orders (Admin / Staff / Shop)
// ADDED: pagination support
// ─────────────────────────────────────────────
const getAllOrders = async (filters) => {
  const whereClause = {};

  if (filters.order_status) whereClause.order_status = filters.order_status;
  if (filters.payment_status) whereClause.payment_status = filters.payment_status;
  if (filters.shop_id) whereClause.shop_id = parseInt(filters.shop_id, 10);
  if (filters.user_id) whereClause.user_id = parseInt(filters.user_id, 10);

  // ADDED: pagination
  const page = Math.max(1, parseInt(filters.page || 1, 10));
  const limit = Math.min(100, Math.max(1, parseInt(filters.limit || 20, 10)));
  const offset = (page - 1) * limit;

  const { count, rows } = await Order.findAndCountAll({
    where: whereClause,
    order: [["createdAt", "DESC"]],
    limit,
    offset
  });

  return {
    total: count,
    page,
    limit,
    totalPages: Math.ceil(count / limit),
    orders: rows
  };
};

// ─────────────────────────────────────────────
// 🔹 Update Order Status (Admin / Staff)
// FIXED: enforces state machine — no arbitrary jumps
// ─────────────────────────────────────────────
const updateOrderStatus = async (orderId, status, shopId) => {
  const order = await findOrder(orderId);

  if (!order) {
    throw makeError("Order not found", 404);
  }

  const t = await sequelize.transaction();

  try {
    if (status) {
      const allowedNextStates = VALID_TRANSITIONS[order.order_status];

      if (!allowedNextStates) {
        throw makeError(`Unknown current order status: ${order.order_status}`);
      }

      if (!allowedNextStates.includes(status)) {
        throw makeError(
          `Cannot transition order from "${order.order_status}" to "${status}". ` +
          `Allowed transitions: ${allowedNextStates.join(", ") || "none"}`
        );
      }

      // If transitioning to ACCEPTED, deduct stock
      if (status === "ACCEPTED" && order.order_status !== "ACCEPTED") {
        await inventoryService.deductStockForOrder(
          typeof order.items === 'string' ? JSON.parse(order.items) : order.items, 
          shopId ? parseInt(shopId, 10) : order.shop_id, 
          order.order_id, 
          null, 
          t
        );
      }

      order.order_status = status;
    }

    if (shopId) {
      order.shop_id = parseInt(shopId, 10);
    }

    await order.save({ transaction: t });
    await t.commit();
    return order;
  } catch (err) {
    await t.rollback();
    throw err;
  }
  return order;
};

// ─────────────────────────────────────────────
// 🔹 Update Payment Status (Admin only)
// ─────────────────────────────────────────────
const updatePaymentStatus = async (orderId, status) => {
  const order = await findOrder(orderId);

  if (!order) {
    throw makeError("Order not found", 404);
  }

  const validPaymentStatuses = ["PENDING", "PAID", "FAILED", "REFUND_PENDING"];

  if (!validPaymentStatuses.includes(status)) {
    throw makeError(`Invalid payment status: ${status}`);
  }

  order.payment_status = status;
  await order.save();
  return order;
};

// Helper: generate a unique customer-facing order ID (e.g. GMORD00001)
const generateOrderId = async () => {
  const lastOrder = await Order.findOne({
    attributes: ["order_id"],
    order: [["id", "DESC"]],
    raw: true,
    paranoid: false
  });

  let nextId = 1;

  if (lastOrder && lastOrder.order_id) {
    const lastNumber = parseInt(lastOrder.order_id.replace("GMORD", ""), 10);
    if (!isNaN(lastNumber)) {
      nextId = lastNumber + 1;
    }
  }

  return `GMORD${String(nextId).padStart(5, "0")}`;
};

// ─────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────
module.exports = {
  checkoutSummary,
  createOrder,
  getMyOrders,
  getOrderDetails,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  updatePaymentStatus,
  updatePrescriptionImage,
  reviewPrescription
};