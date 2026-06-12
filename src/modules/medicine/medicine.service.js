const Medicine = require("./medicine.model");
const { Op } = require("sequelize");

// Helper: Generate unique sequential medicine ID (e.g. MED-00001)
const generateMedicineId = async () => {
  const lastMedicine = await Medicine.findOne({
    where: {
      medicine_id: {
        [Op.like]: "MED-%"
      }
    },
    order: [["id", "DESC"]],
    raw: true
  });

  let nextId = 1;

  if (lastMedicine && lastMedicine.medicine_id) {
    const match = lastMedicine.medicine_id.match(/^MED-(\d+)$/);
    if (match) {
      nextId = parseInt(match[1], 10) + 1;
    }
  }

  return `MED-${String(nextId).padStart(5, "0")}`;
};

// 🔹 Create
exports.create = async (data, user) => {
  // Auto-generate unique medicine ID
  const medicine_id = await generateMedicineId();

  return await Medicine.create({
    ...data,
    medicine_id,
    created_by: user.id
  });
};

// 🔹 Get for users (mobile app)
exports.getForUsers = async () => {
  return await Medicine.findAll({
    where: {
      is_active: true,
      show_to_users: true,
      requires_prescription: false
    }
  });
};

// 🔹 Get all (admin / shop)
exports.getAll = async (query = {}) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const offset = (page - 1) * limit;

  const where = {};

  if (query.search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${query.search}%` } },
      { medicine_id: { [Op.like]: `%${query.search}%` } }
    ];
  }

  if (query.category && query.category !== "All") {
    where.category = query.category;
  }

  if (query.type && query.type !== "All") {
    where.type = query.type;
  }

  if (query.status && query.status !== "All") {
    where.is_active = query.status === "Active";
  }

  const { count, rows } = await Medicine.findAndCountAll({
    where,
    limit,
    offset,
    order: [["id", "DESC"]]
  });

  return {
    data: rows,
    meta: {
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    }
  };
};

// 🔹 Update
exports.update = async (id, data) => {
  const [affectedCount] = await Medicine.update(data, {
    where: { id }
  });

  if (affectedCount === 0) {
    const error = new Error("Medicine not found");
    error.statusCode = 404;
    throw error;
  }

  return { message: "Updated successfully" };
};

// 🔹 Toggle Active
exports.toggleStatus = async (id) => {
  const medicine = await Medicine.findByPk(id);

  if (!medicine) {
    const error = new Error("Medicine not found");
    error.statusCode = 404;
    throw error;
  }

  medicine.is_active = !medicine.is_active;
  await medicine.save();

  return { message: "Status updated", is_active: medicine.is_active };
};