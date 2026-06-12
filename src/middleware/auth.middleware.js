const jwt = require("jsonwebtoken");
const { parseCookies } = require("../utils/jwt");

module.exports = (req, res, next) => {
  try {
    // Attempt to extract token from cookies first, then fallback to Authorization header
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies.token || req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
};