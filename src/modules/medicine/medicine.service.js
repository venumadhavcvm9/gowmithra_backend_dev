const Medicine = require("./medicine.model");

// 🔹 Create
exports.create = async (data, user) => {
  return await Medicine.create({
    ...data,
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
exports.getAll = async () => {
  return await Medicine.findAll();
};

// 🔹 Update
exports.update = async (id, data) => {
  await Medicine.update(data, {
    where: { id }
  });

  return { message: "Updated successfully" };
};

// 🔹 Toggle Active
exports.toggleStatus = async (id) => {
  const medicine = await Medicine.findByPk(id);

  if (!medicine) throw new Error("Medicine not found");

  medicine.is_active = !medicine.is_active;
  await medicine.save();

  return { message: "Status updated", is_active: medicine.is_active };
};