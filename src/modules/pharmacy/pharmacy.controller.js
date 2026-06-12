const pharmacyService = require("./pharmacy.service");

// Simple error handler wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// ======================= INVENTORY =======================
exports.getInventory = asyncHandler(async (req, res) => {
  const productsWithStock = await pharmacyService.getInventory(req.user.id);
  res.status(200).json({ success: true, data: productsWithStock });
});

exports.updateStock = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { stock } = req.body;

  try {
    const updatedStock = await pharmacyService.updateStock(req.user.id, id, stock);
    res.status(200).json({
      success: true,
      message: "Stock updated successfully",
      data: updatedStock
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ success: false, message: error.message });
  }
});

// ======================= SALES =======================
exports.getSales = asyncHandler(async (req, res) => {
  const mappedSales = await pharmacyService.getSales(req.user.id);
  res.status(200).json({ success: true, data: mappedSales });
});

exports.checkout = asyncHandler(async (req, res) => {
  const { customerName, customerPhone, items, paymentMode } = req.body;

  try {
    const sale = await pharmacyService.checkout(req.user.id, customerName, customerPhone, items, paymentMode);
    res.status(201).json({ success: true, data: sale, message: "Checkout successful" });
  } catch (error) {
    res.status(error.statusCode || 500).json({ success: false, message: error.message });
  }
});

// ======================= SETTLEMENTS =======================
exports.getSettlements = asyncHandler(async (req, res) => {
  const mappedSettlements = await pharmacyService.getSettlements(req.user.id, req.user.role);
  res.status(200).json({ success: true, data: mappedSettlements });
});

exports.createSettlement = asyncHandler(async (req, res) => {
  const { saleTitle, amount, receiptUrl, reason } = req.body;
  const settlement = await pharmacyService.createSettlement(req.user.id, saleTitle, amount, receiptUrl, reason);
  res.status(201).json({ success: true, data: settlement, message: "Settlement created" });
});

exports.updateSettlementStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const settlement = await pharmacyService.updateSettlementStatus(req.user.id, id, status, req.user.role);
    res.status(200).json({ success: true, data: settlement, message: `Settlement ${status}` });
  } catch (error) {
    res.status(error.statusCode || 500).json({ success: false, message: error.message });
  }
});

// ======================= RETURNS =======================
exports.getReturns = asyncHandler(async (req, res) => {
  const mappedReturns = await pharmacyService.getReturns(req.user.id);
  res.status(200).json({ success: true, data: mappedReturns });
});

exports.createReturn = asyncHandler(async (req, res) => {
  const { saleId, customerName, productName, quantity, refundAmount, reason } = req.body;
  const returnItem = await pharmacyService.createReturn(req.user.id, saleId, customerName, productName, quantity, refundAmount, reason);
  res.status(201).json({ success: true, data: returnItem, message: "Return logged successfully" });
});

// ======================= USERS (CUSTOMERS) =======================
exports.getUserByMobile = asyncHandler(async (req, res) => {
  const { mobile } = req.params;

  try {
    const user = await pharmacyService.getUserByMobile(mobile);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(error.statusCode || 500).json({ success: false, message: error.message });
  }
});
