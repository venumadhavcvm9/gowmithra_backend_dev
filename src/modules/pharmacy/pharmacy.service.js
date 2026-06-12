const PharmacyInventory = require("./models/pharmacyInventory.model");
const PharmacySale = require("./models/pharmacySale.model");
const PharmacySettlement = require("./models/pharmacySettlement.model");
const PharmacyReturn = require("./models/pharmacyReturn.model");
const Medicine = require("../medicine/medicine.model");
const User = require("../user/user.model");
const Shop = require("../shop/shop.model");

exports.getInventory = async (shopId) => {
  const medicines = await Medicine.findAll();
  const inventory = await PharmacyInventory.findAll({ where: { shop_id: shopId } });

  const inventoryMap = {};
  inventory.forEach(inv => {
    inventoryMap[inv.medicine_id] = inv.stock;
  });

  return medicines.map(med => ({
    id: med.medicine_id,
    name: med.name,
    price: med.price,
    category: med.category,
    sub_category: med.sub_category,
    stock: inventoryMap[med.id] || 150,
    code: med.medicine_id,
    color: 'White',
    dosage: 'Standard'
  }));
};

exports.updateStock = async (shopId, medicineId, stock) => {
  const targetStock = parseInt(stock, 10);
  if (targetStock < 0) {
    const error = new Error("Stock cannot be negative");
    error.statusCode = 400;
    throw error;
  }

  let medicine = null;
  if (typeof medicineId === 'number' || /^\d+$/.test(medicineId)) {
    medicine = await Medicine.findByPk(medicineId);
  }
  if (!medicine) {
    medicine = await Medicine.findOne({ where: { medicine_id: String(medicineId) } });
  }
  if (!medicine) {
    const error = new Error("Medicine not found");
    error.statusCode = 404;
    throw error;
  }

  const [inventoryItem] = await PharmacyInventory.findOrCreate({
    where: { medicine_id: medicine.id, shop_id: shopId },
    defaults: { stock: 0 }
  });

  inventoryItem.stock = targetStock;
  await inventoryItem.save();

  return {
    medicine_id: medicine.medicine_id,
    name: medicine.name,
    stock: inventoryItem.stock
  };
};

exports.getSales = async (shopId) => {
  const sales = await PharmacySale.findAll({ 
    where: { shop_id: shopId }, 
    order: [['createdAt', 'DESC']] 
  });
  
  return sales.map(sale => {
    let parsedItems = sale.items || [];
    if (typeof parsedItems === 'string') {
      try { parsedItems = JSON.parse(parsedItems); } 
      catch (e) { parsedItems = []; }
    }

    return {
      id: sale.transaction_id,
      customerName: sale.customer_name || 'Walk-in',
      customerPhone: sale.customer_phone || 'N/A',
      items: parsedItems,
      total: parseFloat(sale.total_amount),
      paymentMode: sale.payment_mode,
      timestamp: new Date(sale.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })
    };
  });
};

exports.checkout = async (shopId, customerName, customerPhone, items, paymentMode) => {
  if (!items || !Array.isArray(items) || items.length === 0) {
    const error = new Error("No items provided for checkout");
    error.statusCode = 400;
    throw error;
  }

  let calculatedTotal = 0;
  const processedItems = [];

  for (const item of items) {
    const identifier = item.id || item.medicine_id || item.code;
    if (!identifier) continue;

    let medicine = null;
    if (typeof identifier === 'number' || /^\d+$/.test(identifier)) {
      medicine = await Medicine.findByPk(identifier);
    }
    if (!medicine) {
      medicine = await Medicine.findOne({ where: { medicine_id: String(identifier) } });
    }

    if (medicine) {
      const quantity = parseInt(item.quantity || item.qty || item.count || 1, 10);
      const realPrice = parseFloat(medicine.price) || 0;
      const itemSubtotal = realPrice * quantity;
      
      calculatedTotal += itemSubtotal;
      processedItems.push({
        ...item,
        price: realPrice,
        subtotal: itemSubtotal
      });
      
      const [inventoryItem] = await PharmacyInventory.findOrCreate({
        where: { medicine_id: medicine.id, shop_id: shopId },
        defaults: { stock: 150 }
      });

      inventoryItem.stock = Math.max(0, inventoryItem.stock - quantity);
      await inventoryItem.save();
    }
  }

  const transaction_id = "TXN-" + Math.floor(1000 + Math.random() * 9000);

  const sale = await PharmacySale.create({
    transaction_id,
    shop_id: shopId,
    customer_name: customerName,
    customer_phone: customerPhone,
    items: processedItems,
    total_amount: calculatedTotal,
    payment_mode: paymentMode
  });

  return sale;
};

exports.getSettlements = async (shopId, userRole) => {
  const whereClause = userRole === 'ADMIN' ? {} : { shop_id: shopId };

  const settlements = await PharmacySettlement.findAll({ 
    where: whereClause, 
    order: [['createdAt', 'DESC']] 
  });

  const shops = await Shop.findAll();
  const shopMap = {};
  shops.forEach(s => { shopMap[s.id] = s.name; });

  return settlements.map(s => ({
    id: s.settlement_id,
    shopName: shopMap[s.shop_id] || "HQ / Admin",
    saleTitle: s.sale_title,
    amount: parseFloat(s.amount),
    receiptUrl: s.receipt_url,
    reason: s.reason,
    status: s.status,
    timestamp: new Date(s.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })
  }));
};

exports.createSettlement = async (shopId, saleTitle, amount, receiptUrl, reason) => {
  const settlement_id = "APP-" + Math.floor(100 + Math.random() * 900);

  return await PharmacySettlement.create({
    settlement_id,
    shop_id: shopId,
    sale_title: saleTitle,
    amount,
    receipt_url: receiptUrl,
    reason,
    status: "Pending"
  });
};

exports.updateSettlementStatus = async (shopId, settlementId, status, userRole) => {
  if (!["Approved", "Rejected"].includes(status)) {
    const error = new Error("Invalid status");
    error.statusCode = 400;
    throw error;
  }

  const whereClause = userRole === 'ADMIN' 
    ? { settlement_id: settlementId } 
    : { settlement_id: settlementId, shop_id: shopId };

  const settlement = await PharmacySettlement.findOne({ where: whereClause });
  if (!settlement) {
    const error = new Error("Settlement not found");
    error.statusCode = 404;
    throw error;
  }

  settlement.status = status;
  await settlement.save();

  return settlement;
};

exports.getReturns = async (shopId) => {
  const returns = await PharmacyReturn.findAll({ 
    where: { shop_id: shopId }, 
    order: [['createdAt', 'DESC']] 
  });

  return returns.map(r => ({
    id: r.return_id,
    saleId: r.sale_id,
    customerName: r.customer_name,
    productName: r.product_name,
    quantity: r.quantity,
    refundAmount: parseFloat(r.refund_amount),
    reason: r.reason,
    status: r.status,
    timestamp: new Date(r.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })
  }));
};

exports.createReturn = async (shopId, saleId, customerName, productName, quantity, refundAmount, reason) => {
  const return_id = "RET-" + Math.floor(10 + Math.random() * 90);

  return await PharmacyReturn.create({
    return_id,
    shop_id: shopId,
    sale_id: saleId,
    customer_name: customerName,
    product_name: productName,
    quantity,
    refund_amount: refundAmount,
    reason,
    status: "Completed"
  });
};

exports.getUserByMobile = async (mobile) => {
  if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
    const error = new Error("Valid 10-digit mobile number is required");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findOne({ 
    where: { mobile },
    attributes: { exclude: ["password"] } 
  });

  if (!user) {
    const error = new Error("User not found with this mobile number");
    error.statusCode = 404;
    throw error;
  }

  return user;
};
