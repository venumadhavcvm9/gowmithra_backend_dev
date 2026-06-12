const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Shop = require("./shop.model");
const sequelize = require("../../config/db");
const ShopVillage = require("./shopVillage.model");
exports.create = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const {
      shop_id,
      name,
      contact_number,
      username,
      password,
      state_id,
      district_id,
      constituency_id,
      mandal_id,
      shop_type,
      villages // array
    } = req.body;

    if (!shop_id || !username || !password) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    // Check for duplicate shop_id
    const existingShop = await Shop.findOne({ where: { shop_id } });
    if (existingShop) {
      const error = new Error("Shop with this Shop ID already exists");
      error.statusCode = 400;
      throw error;
    }

    // Check for duplicate username
    const existingUser = await Shop.findOne({ where: { username } });
    if (existingUser) {
      const error = new Error("Username is already taken by another shop");
      error.statusCode = 400;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const shop = await Shop.create({
      shop_id,
      name,
      contact_number,
      username,
      password: hashedPassword,
      state_id,
      district_id,
      mandal_id,
      constituency_id,
      shop_type: shop_type || "STANDARD",
    }, { transaction: t });

    // Insert villages mapping
    if (villages && villages.length > 0) {
      await ShopVillage.bulkCreate(
        villages.map(v => ({
          shop_id: shop.id,
          village_id: v
        })),
        { transaction: t }
      );
    }
    await t.commit();

    res.json({
      message: "Shop created successfully",
      shop
    });

  } catch (err) {
    await t.rollback();
    next(err);
  }
};

exports.getAll = async (req, res, next) => {
  try {
    const shops = await Shop.findAll({
      attributes: { exclude: ['password'] }
    });

    const allShopVillages = await ShopVillage.findAll();

    const shopsWithVillages = shops.map(shop => {
      const shopVillages = allShopVillages
        .filter(sv => sv.shop_id === shop.id)
        .map(sv => sv.village_id);

      return {
        ...shop.toJSON(),
        villages: shopVillages
      };
    });

    res.json({
      message: "Shops retrieved successfully",
      data: shopsWithVillages
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
    }

    const shop = await Shop.findOne({ where: { username } });
    if (!shop) {
      return res.status(401).json({ message: "Invalid credentials (shop not found)" });
    }

    const isMatch = await bcrypt.compare(password, shop.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials (wrong password)" });
    }

    const token = jwt.sign(
      {
        id: shop.id,
        role: shop.shop_type === "PHARMACY" ? "PHARMACY_OWNER" : "SHOP_OWNER"
      },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "7d" }
    );

    // Securely store the token in an HTTP-Only cookie, just like Admins and Users!
    const { setTokenCookie } = require("../../utils/jwt");
    setTokenCookie(res, token);

    res.json({
      message: "Shop Login successful",
      shop: {
        id: shop.id,
        shop_id: shop.shop_id,
        name: shop.name,
        shop_type: shop.shop_type
      }
    });

  } catch (err) {
    next(err);
  }
};