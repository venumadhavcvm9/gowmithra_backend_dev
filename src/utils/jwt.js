const jwt = require("jsonwebtoken");

// ─── Shared cookie options ────────────────────────────────────────────────────
const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
};

// ─── Token generation ─────────────────────────────────────────────────────────
exports.generateToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES }
  );
};

// ─── Cookie max-age ───────────────────────────────────────────────────────────
const UNIT_TO_MS = {
  d: 24 * 60 * 60 * 1000,
  h: 60 * 60 * 1000,
  m: 60 * 1000,
};

const DEFAULT_MAX_AGE = UNIT_TO_MS.d; // 1 day

const getCookieMaxAge = () => {
  const expires = process.env.JWT_EXPIRES || "1d";
  const unit = expires.slice(-1);
  const num = parseInt(expires, 10);

  if (isNaN(num) || !UNIT_TO_MS[unit]) return DEFAULT_MAX_AGE;
  return num * UNIT_TO_MS[unit];
};

// ─── Set / clear cookie ───────────────────────────────────────────────────────
exports.setTokenCookie = (res, token) => {
  res.cookie("token", token, { ...BASE_COOKIE_OPTIONS, maxAge: getCookieMaxAge() });
};

exports.clearTokenCookie = (res) => {
  res.clearCookie("token", BASE_COOKIE_OPTIONS);
};

// ─── Cookie parser ────────────────────────────────────────────────────────────
exports.parseCookies = (cookieHeader) => {
  if (!cookieHeader) return {};

  return cookieHeader.split(";").reduce((cookies, cookie) => {
    const eqIndex = cookie.indexOf("=");
    if (eqIndex === -1) return cookies;

    const name = cookie.slice(0, eqIndex).trim();
    const raw = cookie.slice(eqIndex + 1).trim();

    try {
      cookies[name] = decodeURIComponent(raw);
    } catch {
      cookies[name] = raw; // fallback to raw value if decoding fails
    }

    return cookies;
  }, {});
};