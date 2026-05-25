const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const authRoutes = require("./modules/auth/auth.routes");
const employeeRoutes = require("./modules/employee/employee.routes");
const areaDoctorRoutes = require("./modules/areaDoctor/areaDoctor.routes");
const userRoutes = require("./modules/user/user.routes");

// Debug (optional)
// console.log("authRoutes type:", typeof authRoutes);

const app = express();


app.use(cors());
app.use(helmet());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);

// Error handler
app.use(require("./middleware/error.middleware"));
// Shops handler
app.use("/api/shops", require("./modules/shop/shop.routes"));

// Area Doctors Handler
app.use("/api/area-doctors", require("./modules/areaDoctor/areaDoctor.routes"));

// Add medicine handler
app.use("/api/medicines", require("./modules/medicine/medicine.routes"));

// user creation handler
app.use("/api/users", userRoutes);

// bycrypt 
// const bcrypt = require("bcryptjs");
// bcrypt.hash("123456", 10).then(console.log);

// Locations
app.use("/api/locations", require("./modules/location/location.routes"));

/* ================= TEST ROUTE ================= */
app.get("/", (req, res) => {
  res.send("🚀 GowMithra Backend Running Successfully");
});

// ✅ Dashboard (Master admin root)
app.use("/api/dashboard", require("./modules/dashboard/dashboard.routes"));

module.exports = app;