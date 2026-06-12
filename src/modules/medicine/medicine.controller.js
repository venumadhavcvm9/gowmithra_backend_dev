const service = require("./medicine.service");

// CREATE
exports.create = async (req, res, next) => {
  try {
    const result = await service.create(req.body, req.user);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// GET USER SIDE
exports.getForUsers = async (req, res, next) => {
  try {
    const result = await service.getForUsers();
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// GET ALL
exports.getAll = async (req, res, next) => {
  try {
    const result = await service.getAll(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// UPDATE
exports.update = async (req, res, next) => {
  try {
    const result = await service.update(req.params.id, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

// TOGGLE ACTIVE
exports.toggleStatus = async (req, res, next) => {
  try {
    const result = await service.toggleStatus(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
};