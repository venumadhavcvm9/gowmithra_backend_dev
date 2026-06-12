const service = require("./auth.service");
const { generateToken, setTokenCookie, clearTokenCookie } = require("../../utils/jwt");

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await service.login(email, password);

    const token = generateToken(user);

    // Store JWT token in secure HTTP-only cookie
    setTokenCookie(res, token);

    const userResponse = user.toJSON();
    delete userResponse.password;

    res.json({
      message: "Login successful",
      token,
      user: userResponse,
    });
  } catch (err) {
    next(err);
  }
};

// logout
exports.logout = async (req, res, next) => {
  try {
    // Clear JWT token from cookies
    clearTokenCookie(res);

    res.json({
      message: "Logout successful"
    });
  } catch (err) {
    next(err);
  }
};