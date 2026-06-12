require("dotenv").config();
const app = require("./src/app");
const sequelize = require("./src/config/db");


//sequelize.sync({ alter: true })
sequelize.sync().then(() => {
  console.log("DB Connected");

  app.listen(process.env.PORT, () => {
    console.log(`Server running on ${process.env.PORT}`);
  });
});