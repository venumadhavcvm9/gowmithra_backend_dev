const bcrypt = require("bcryptjs");
const AreaDoctor = require("./areaDoctor.model");
const AreaDoctorVillage = require("./areaDoctorVillage.model");
const sequelize = require("../../config/db");
const jwt = require("../../utils/jwt");

exports.create = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const {
      full_name,
      mobile,
      address,
      aadhaar,
      pan,
      villages
    } = req.body;

    // ✅ Basic validation
    if (!full_name || !mobile) {
      return res.status(400).json({ message: "Full name & mobile required" });
    }

    // 🔥 Generate doctor ID
    const doctor_id = await generateDoctorId();

    // 🔐 Default password
    const defaultPassword = "123456";
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    // ✅ Create doctor
    const doctor = await AreaDoctor.create({
      doctor_id,
      full_name,
      mobile,
      address,
      aadhaar,
      pan,
      username: doctor_id,
      password: hashedPassword,
      status: "ACTIVE"
    }, { transaction: t });

    // ✅ Insert villages mapping
    if (villages && villages.length > 0) {
      const values = villages.map(v => ({
        doctor_id: doctor.id, // FK
        village_id: v
      }));

      await AreaDoctorVillage.bulkCreate(values, { transaction: t });
    }

    await t.commit();

    res.json({
      message: "Area Doctor created successfully",
      doctor_id: doctor.doctor_id,
      defaultPassword // remove in production
    });

  } catch (err) {
    await t.rollback();
    next(err);
  }
};

const generateDoctorId = async () => {
  const lastDoctor = await AreaDoctor.findOne({
    attributes: ["doctor_id"],
    order: [["id", "DESC"]],
    raw: true,
  });

  let nextId = 1;

  if (lastDoctor && lastDoctor.doctor_id) {
    const lastNumber = parseInt(lastDoctor.doctor_id.replace("AD", ""));
    nextId = lastNumber + 1;
  }

  return `AD${String(nextId).padStart(4, "0")}`;
};

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // 🔍 Find doctor
    const doctor = await AreaDoctor.findOne({
      where: { username }
    });

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    // 🔒 Check password
    const isMatch = await bcrypt.compare(password, doctor.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 🚫 Check status
    if (doctor.status !== "ACTIVE") {
      return res.status(403).json({ message: "Doctor is inactive" });
    }

    // 🔑 Generate token
    const token = jwt.generateToken({
      id: doctor.id,
      role: "AREA_DOCTOR"
    });

    // Store JWT token in secure HTTP-only cookie
    jwt.setTokenCookie(res, token);

    // 🔥 First login check
    if (!doctor.is_password_changed) {
      return res.json({
        message: "First login - change password required",
        firstLogin: true,
        token
      });
    }

    // ✅ Normal login
    res.json({
      message: "Login successful",
      token,
      doctor: {
        id: doctor.id,
        doctor_id: doctor.doctor_id,
        full_name: doctor.full_name
      }
    });

  } catch (err) {
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const doctors = await AreaDoctor.findAll({
      attributes: { exclude: ["password"] }
    });
    res.json({ message: "Area Doctors retrieved successfully", data: doctors });
  } catch (err) {
    next(err);
  }
};

exports.getPublicList = async (req, res, next) => {
  try {
    const doctors = await AreaDoctor.findAll({
      where: { status: "ACTIVE" },
      attributes: ["id", "doctor_id", "full_name", "mobile", "address"]
    });
    res.json({ message: "Public Area Doctors retrieved successfully", data: doctors });
  } catch (err) {
    next(err);
  }
};


exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const doctor = await AreaDoctor.findByPk(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: "Area Doctor not found" });
    }

    doctor.status = status;
    await doctor.save();
    
    res.json({ message: `Area Doctor status updated to ${status}`, data: doctor });
  } catch (err) {
    next(err);
  }
};

exports.updateDetails = async (req, res, next) => {
  try {
    const doctor = await AreaDoctor.findByPk(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: "Area Doctor not found" });
    }

    const updateData = { ...req.body };
    delete updateData.id;
    delete updateData.mobile;
    delete updateData.doctor_id;

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    await doctor.update(updateData);
    res.json({ message: "Area Doctor updated successfully", data: doctor });
  } catch (err) {
    next(err);
  }
};