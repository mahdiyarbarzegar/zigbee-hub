require("dotenv").config();
const { Sequelize, Model, DataTypes } = require("sequelize");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: process.env.ZIGBEE_HUB_DATABASE_DIR,
  // disable logging; default: console.log
  //logging: true,
});

sequelize
  .authenticate()
  .then(() => {
    console.log(
      "Connection to ZIGBEE_HUB DATABASE has been established successfully."
    );
  })
  .catch((error) => {
    console.error("Unable to connect to the ZIGBEE_HUB DATABASE:", error);
  });

module.exports = { sequelize };
