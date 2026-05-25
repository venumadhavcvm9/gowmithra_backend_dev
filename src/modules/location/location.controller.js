const sequelize = require("../../config/db");

// ================= STATES =================
exports.getStates = async (req, res, next) => {
  try {
    const [data] = await sequelize.query(
      "SELECT id, name FROM states ORDER BY name ASC"
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
};

// ================= DISTRICTS =================
exports.getDistricts = async (req, res, next) => {
  try {
    const { state_id } = req.query;

    const [data] = await sequelize.query(
      "SELECT id, name FROM districts WHERE state_id = ? ORDER BY name ASC",
      { replacements: [state_id] }
    );

    res.json(data);
  } catch (err) {
    next(err);
  }
};

// ================= MANDALS =================
exports.getMandals = async (req, res, next) => {
  try {
    const { district_id } = req.query;

    const [data] = await sequelize.query(
      "SELECT id, name FROM mandals WHERE district_id = ? ORDER BY name ASC",
      { replacements: [district_id] }
    );

    res.json(data);
  } catch (err) {
    next(err);
  }
};

// ================= CONSTITUENCIES =================
exports.getConstituencies = async (req, res, next) => {
  try {
    const { mandal_id } = req.query;

    const [data] = await sequelize.query(
      "SELECT id, name FROM constituencies WHERE mandal_id = ? ORDER BY name ASC",
      { replacements: [mandal_id] }
    );

    res.json(data);
  } catch (err) {
    next(err);
  }
};

// ================= VILLAGES =================
exports.getVillages = async (req, res, next) => {
  try {
    const { mandal_id } = req.query;

    const [data] = await sequelize.query(
      "SELECT id, name FROM villages WHERE mandal_id = ? ORDER BY name ASC",
      { replacements: [mandal_id] }
    );

    res.json(data);
  } catch (err) {
    next(err);
  }
};