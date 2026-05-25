const bcrypt = require("bcryptjs");
const Employee = require("./employee.model");

exports.create = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const employee = await Employee.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    res.json({ message: "Employee created", employee });
  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const employees = await Employee.findAll({
      attributes: { exclude: ["password"] } // 🔐 hide password
    });

    res.json({
      message: "Employees fetched",
      data: employees,
    });
  } catch (err) {
    next(err);
  }
};