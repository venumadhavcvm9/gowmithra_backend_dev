const inventoryService = require("./inventory.service");

exports.addInwardStock = async (req, res, next) => {
  try {
    const data = await inventoryService.addInwardStock(req.body, req.user?.id);
    res.status(201).json({ message: "Inward stock added successfully", data });
  } catch (error) {
    next(error);
  }
};

exports.transferStockToShop = async (req, res, next) => {
  try {
    const data = await inventoryService.transferStockToShop(req.body, req.user?.id);
    res.status(200).json({ message: "Stock transferred to shop successfully", data });
  } catch (error) {
    next(error);
  }
};

exports.getAgencyStock = async (req, res, next) => {
  try {
    const data = await inventoryService.getAgencyStock(req.query);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
};

exports.getShopStock = async (req, res, next) => {
  try {
    const data = await inventoryService.getShopStock(req.query);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
};

exports.getLedger = async (req, res, next) => {
  try {
    const data = await inventoryService.getLedger(req.query);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};
