const Employee = require("../employee/employee.model");
const User = require("../user/user.model");
const AreaDoctor = require("../areaDoctor/areaDoctor.model");
const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");

// 1. Dashboard Stats
exports.getDashboardStats = async () => {
  const [usersCount, doctorsCount, employeesCount] = await Promise.all([
    User.count(),
    AreaDoctor.count(),
    Employee.count({
      where: {
        role: {
          [Op.ne]: "ADMIN"
        }
      }
    })
  ]);

  return {
    usersCount,
    doctorsCount,
    employeesCount,
  };
};

// 2. Team Management
exports.getEmployees = async () => {
  return await Employee.findAll({
    where: {
      role: {
        [Op.ne]: "ADMIN"
      }
    },
    attributes: { exclude: ["password"] }
  });
};

exports.createEmployee = async (data) => {
  const { name, email, password, role } = data;

  const existing = await Employee.findOne({ where: { email } });
  if (existing) {
    const error = new Error("Employee with this email already exists");
    error.statusCode = 400;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  return await Employee.create({
    name,
    email,
    password: hashedPassword,
    role
  });
};

exports.updateEmployeeStatus = async (id, status) => {
  const employee = await Employee.findByPk(id);
  if (!employee) {
    const error = new Error("Employee not found");
    error.statusCode = 404;
    throw error;
  }
  
  employee.status = status; 
  await employee.save();
  return employee;
};

exports.updateEmployee = async (id, updateData) => {
  const employee = await Employee.findByPk(id);
  if (!employee) {
    const error = new Error("Employee not found");
    error.statusCode = 404;
    throw error;
  }

  if (updateData.password) {
    updateData.password = await bcrypt.hash(updateData.password, 10);
  }

  await employee.update(updateData);
  return employee;
};

// 4. User (Customer) Management
exports.getUsers = async () => {
  return await User.findAll({
    attributes: { exclude: ["password"] }
  });
};
