const Employee = require("../employee/employee.model");
const AreaDoctor = require("../areaDoctor/areaDoctor.model");
const User = require("../user/user.model");

exports.getDashboardData = async (req, res, next) => {
  try {
    const employees = await Employee.count();
    const doctors = await AreaDoctor.count();
    const users = await User.count();

    res.json({
      vendors: employees,
      doctors,
      users,
      sales: 0
    });

  } catch (err) {
    console.error("Dashboard Error:", err);
    next(err);
  }
};