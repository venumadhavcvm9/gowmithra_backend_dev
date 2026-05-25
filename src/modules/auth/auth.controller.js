const service = require("./auth.service");
const { generateToken } = require("../../utils/jwt");

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await service.login(email, password);

    const token = generateToken(user);

    res.json({
      message: "Login successful",
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
};