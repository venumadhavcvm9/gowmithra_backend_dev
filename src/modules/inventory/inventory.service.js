const InventoryStock = require("./inventoryStock.model");
const InventoryLedger = require("./inventoryLedger.model");
const Medicine = require("../medicine/medicine.model");
const Shop = require("../shop/shop.model");
const sequelize = require("../../config/db");

// 1. Add Stock Inward (From Vendor to Agency)
exports.addInwardStock = async (data, userId) => {
  const { medicine_id, quantity, batch_number, expiry_date, notes, invoice_id } = data;

  if (!medicine_id || !quantity || quantity <= 0 || !batch_number || !expiry_date) {
    throw new Error("Missing required stock details (medicine, qty, batch, expiry)");
  }

  const t = await sequelize.transaction();

  try {
    // Upsert the InventoryStock for Agency (shop_id = null)
    let stock = await InventoryStock.findOne({
      where: { medicine_id, shop_id: null, batch_number },
      transaction: t,
    });

    if (stock) {
      stock.quantity += quantity;
      // You may want to update expiry date if it matches batch but changed, usually batch implies same expiry.
      await stock.save({ transaction: t });
    } else {
      stock = await InventoryStock.create({
        medicine_id,
        shop_id: null,
        quantity,
        batch_number,
        expiry_date,
      }, { transaction: t });
    }

    // Add ledger entry
    await InventoryLedger.create({
      medicine_id,
      from_shop_id: null,
      to_shop_id: null, // to agency
      transaction_type: "INWARD",
      quantity,
      batch_number,
      reference_id: invoice_id || "INWARD_STOCK",
      notes,
      performed_by: userId,
    }, { transaction: t });

    await t.commit();
    return stock;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

// 2. Transfer Stock from Agency to Shop
exports.transferStockToShop = async (data, userId) => {
  const { medicine_id, to_shop_id, quantity, batch_number, notes } = data;

  if (!medicine_id || !to_shop_id || !quantity || quantity <= 0 || !batch_number) {
    throw new Error("Missing required transfer details");
  }

  const t = await sequelize.transaction();

  try {
    // Deduct from Agency
    const agencyStock = await InventoryStock.findOne({
      where: { medicine_id, shop_id: null, batch_number },
      transaction: t,
    });

    if (!agencyStock || agencyStock.quantity < quantity) {
      throw new Error("Insufficient stock in the central agency for this batch");
    }

    agencyStock.quantity -= quantity;
    await agencyStock.save({ transaction: t });

    // Add to Shop
    let shopStock = await InventoryStock.findOne({
      where: { medicine_id, shop_id: to_shop_id, batch_number },
      transaction: t,
    });

    if (shopStock) {
      shopStock.quantity += quantity;
      await shopStock.save({ transaction: t });
    } else {
      shopStock = await InventoryStock.create({
        medicine_id,
        shop_id: to_shop_id,
        quantity,
        batch_number,
        expiry_date: agencyStock.expiry_date, // copy from agency stock
      }, { transaction: t });
    }

    // Add ledger entry
    await InventoryLedger.create({
      medicine_id,
      from_shop_id: null,
      to_shop_id,
      transaction_type: "TRANSFER_TO_SHOP",
      quantity,
      batch_number,
      reference_id: "TRANSFER",
      notes,
      performed_by: userId,
    }, { transaction: t });

    await t.commit();
    return { agencyStock, shopStock };
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

// 3. Get Agency Stock
exports.getAgencyStock = async (query) => {
  const { medicine_id, search } = query;
  const whereClause = { shop_id: null };
  if (medicine_id) whereClause.medicine_id = medicine_id;

  const stocks = await InventoryStock.findAll({
    where: whereClause,
    include: [{ model: Medicine, as: "medicine", attributes: ["id", "name", "category", "price", "image"] }]
  });
  return stocks;
};

// 4. Get Shop Stock
exports.getShopStock = async (query) => {
  const { shop_id, medicine_id } = query;
  const whereClause = {};
  if (shop_id) whereClause.shop_id = shop_id;
  else whereClause.shop_id = { [sequelize.Sequelize.Op.not]: null };
  
  if (medicine_id) whereClause.medicine_id = medicine_id;

  const stocks = await InventoryStock.findAll({
    where: whereClause,
    include: [
      { model: Medicine, as: "medicine", attributes: ["id", "name", "category", "price", "image"] },
      { model: Shop, as: "shop", attributes: ["id", "shop_id", "name", "contact_number"] }
    ]
  });
  return stocks;
};

// 5. Get Ledger
exports.getLedger = async (query) => {
  const { limit = 50, page = 1, shop_id, medicine_id, type } = query;
  const offset = (page - 1) * limit;

  const whereClause = {};
  if (medicine_id) whereClause.medicine_id = medicine_id;
  if (type) whereClause.transaction_type = type;

  if (shop_id) {
    whereClause[sequelize.Sequelize.Op.or] = [
      { from_shop_id: shop_id },
      { to_shop_id: shop_id }
    ];
  }

  const { count, rows } = await InventoryLedger.findAndCountAll({
    where: whereClause,
    limit: parseInt(limit),
    offset: parseInt(offset),
    order: [["createdAt", "DESC"]],
    include: [
      { model: Medicine, as: "medicine", attributes: ["id", "name"] },
    ]
  });

  return { total: count, page: parseInt(page), pages: Math.ceil(count / limit), data: rows };
};

// 6. Deduct Stock for Order Fulfillment (called by order service)
exports.deductStockForOrder = async (items, shopId, orderId, userId, t) => {
  // items is an array: [{ medicine_id, quantity }]
  for (const item of items) {
    let remainingToDeduct = item.quantity;

    // Find all batches for this medicine in this shop, ordered by expiry_date ASC (FEFO)
    const availableBatches = await InventoryStock.findAll({
      where: {
        medicine_id: item.id || item.medicine_id,
        shop_id: shopId || null, // if no shop_id, it deducts from agency directly
        quantity: { [sequelize.Sequelize.Op.gt]: 0 }
      },
      order: [["expiry_date", "ASC"]],
      transaction: t,
      lock: t.LOCK.UPDATE
    });

    let totalAvailable = availableBatches.reduce((sum, batch) => sum + batch.quantity, 0);

    if (totalAvailable < remainingToDeduct) {
      throw new Error(`Insufficient stock for medicine ID ${item.id || item.medicine_id}. Required: ${remainingToDeduct}, Available: ${totalAvailable}`);
    }

    for (const batch of availableBatches) {
      if (remainingToDeduct <= 0) break;

      const deductAmount = Math.min(batch.quantity, remainingToDeduct);
      batch.quantity -= deductAmount;
      remainingToDeduct -= deductAmount;

      await batch.save({ transaction: t });

      // Create ledger entry
      await InventoryLedger.create({
        medicine_id: item.id || item.medicine_id,
        from_shop_id: shopId || null,
        to_shop_id: null, // Out to customer
        transaction_type: "ORDER_FULFILLMENT",
        quantity: deductAmount,
        batch_number: batch.batch_number,
        reference_id: orderId,
        performed_by: userId,
      }, { transaction: t });
    }
  }
};
