const { Sequelize, DataTypes, DATE } = require("sequelize");
const { sequelize } = require("./base.entity");


const mdmDEVOVModel = sequelize.define(
  "Zigbee_DeviceOverview",
  {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      unique: true,
    },

    ieeeAdd: { type: DataTypes.STRING, unique: true },
    friendlyName: { type: DataTypes.STRING, unique: true },
    supported: DataTypes.BOOLEAN,
    verified: { type: DataTypes.BOOLEAN, defaultValue: false },
    registered: { type: DataTypes.BOOLEAN, defaultValue: false },
    status: DataTypes.BOOLEAN,
    isRemoved: { type: DataTypes.BOOLEAN, defaultValue: false },
    name: DataTypes.STRING,
    group: DataTypes.STRING,
    model: DataTypes.STRING,
    modelID: DataTypes.STRING,
    manufacturer: DataTypes.STRING,
    vendor: DataTypes.STRING,
    powerSource: DataTypes.STRING,
    type: DataTypes.STRING,
    description: DataTypes.STRING,
  },
  { freezeTableName: true }
);

let memDATAHISModel = new Array();
let memPROPModel = new Array();
let mdmDEVList = new Array();

const MDM_DATABASE_MODEL = {
  mdmDEVOVModel,
  memDATAHISModel,
  memPROPModel,
};

const MDM_DEVICE_LIST = {
  mdmDEVList,
};

module.exports = { MDM_DATABASE_MODEL, MDM_DEVICE_LIST };
