const bcrypt = require("bcryptjs");
const Employee = require("../employee/employee.model");

exports.login = async (email, password) => {
  const user = await Employee.findOne({ where: { email } });

  if (!user) throw new Error("User not found");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error("Invalid password");

  return user;
};