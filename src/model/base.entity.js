require("dotenv").config();
const { Sequelize, Model, DataTypes } = require("sequelize");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: process.env.DATABASE_DIR,
  // disable logging; default: console.log
  logging: false,
});

console.log("base");
module.exports = { sequelize };
