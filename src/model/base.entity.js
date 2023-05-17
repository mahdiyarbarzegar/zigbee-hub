const { Sequelize, Model, DataTypes } = require("sequelize");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: __dirname + "/models.sqlite",
  // disable logging; default: console.log
  logging: false,
});

console.log("base");
module.exports = { sequelize };
