const bcrypt = require("bcryptjs");
const Employee = require("../employee/employee.model");

exports.login = async (email, password) => {
  const user = await Employee.findOne({ where: { email } });

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const error = new Error("Invalid password");
    error.statusCode = 401;
    throw error;
  }

  return user;
};