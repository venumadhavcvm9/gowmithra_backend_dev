const bcrypt = require("bcryptjs");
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
      mandal_id,
      constituency_id,
      villages // array
    } = req.body;

    if (!shop_id || !username || !password) {
      return res.status(400).json({ message: "Required fields missing" });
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
    }, { transaction: t });

    // Insert villages mapping
        if (villages && villages.length > 0) {
        await sequelize.models.shop_villages.bulkCreate(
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