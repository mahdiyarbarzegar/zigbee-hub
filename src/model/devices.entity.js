const { Sequelize, DataTypes, DATE } = require("sequelize");
const { sequelize } = require("./base.entity");

const mdmDEVOVModel = sequelize.define("Zigbee_DeviceOverview", {
  id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
    unique: true,
  },

  ieeeAdd: { type: DataTypes.STRING, unique: true },
  friendlyName: { type: DataTypes.STRING, unique: true },
  status: DataTypes.BOOLEAN,
  isRemoved: DataTypes.BOOLEAN,
  model: DataTypes.STRING,
  modelID: DataTypes.STRING,
  manufacturer: DataTypes.STRING,
  vendor: DataTypes.STRING,
  powerSource: DataTypes.STRING,
  type: DataTypes.STRING,
  description: DataTypes.STRING,
});

let memDATAHISModel = new Array();
let memPROPModel = new Array();

module.exports = { mdmDEVOVModel, memDATAHISModel, memPROPModel };
