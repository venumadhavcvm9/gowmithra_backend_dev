const bcrypt = require("bcryptjs");
const Employee = require("./employee.model");

exports.create = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await Employee.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "Employee with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const employee = await Employee.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    const employeeResponse = employee.toJSON();
    delete employeeResponse.password;

    res.json({ message: "Employee created", employee: employeeResponse });
  } catch (err) {
    err.statusCode = 400;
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