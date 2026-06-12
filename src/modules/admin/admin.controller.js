const service = require("./admin.service");

// Dashboard
exports.getDashboardStats = async (req, res, next) => {
  try {
    const stats = await service.getDashboardStats();
    res.json({ message: "Dashboard stats loaded successfully", data: stats });
  } catch (err) {
    next(err);
  }
};

// Employees
exports.getEmployees = async (req, res, next) => {
  try {
    const employees = await service.getEmployees();
    res.json({ message: "Employees retrieved successfully", data: employees });
  } catch (err) {
    next(err);
  }
};

exports.createEmployee = async (req, res, next) => {
  try {
    const employee = await service.createEmployee(req.body);
    res.status(201).json({ message: "Employee created successfully", data: employee });
  } catch (err) {
    next(err);
  }
};

exports.updateEmployeeStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const employee = await service.updateEmployeeStatus(req.params.id, status);
    res.json({ message: `Employee status updated to ${status}`, data: employee });
  } catch (err) {
    next(err);
  }
};

exports.updateEmployee = async (req, res, next) => {
  try {
    const employee = await service.updateEmployee(req.params.id, req.body);
    res.json({ message: "Employee updated successfully", data: employee });
  } catch (err) {
    next(err);
  }
};

// Users (Customers)
exports.getUsers = async (req, res, next) => {
  try {
    const users = await service.getUsers();
    res.json({ message: "Users retrieved successfully", data: users });
  } catch (err) {
    next(err);
  }
};
