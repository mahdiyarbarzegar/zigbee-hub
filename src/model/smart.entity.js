const { Sequelize, DataTypes, DATE } = require("sequelize");
const { sequelize } = require("./base.entity");
const {
  dataHistoryTableGenerate,
} = require("../controller/devices.controller");

const mdmSmartScenario = sequelize.define(
  "Zigbee_SmartScenario",
  {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      unique: true,
    },
    active: { type: DataTypes.BOOLEAN, defaultValue: true, allowNull: false },
    title: { type: DataTypes.STRING },
    expireAt: { type: DataTypes.DATEONLY },
    isExpired: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
  },
  { freezeTableName: true }
);

const mdmIfPartScenario = sequelize.define(
  "Zigbee_IfPartScenario",
  {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      unique: true,
    },
    logic: { type: DataTypes.INTEGER },
    type: { type: DataTypes.INTEGER },
    ieeeAdd: { type: DataTypes.STRING },
    property: { type: DataTypes.STRING },
    propertyType: { type: DataTypes.STRING },
    propertyOperator: { type: DataTypes.INTEGER },
    numValue: { type: DataTypes.INTEGER },
    binValue: { type: DataTypes.STRING },
    timeType: { type: DataTypes.INTEGER },
    timeStart: { type: DataTypes.STRING },
    timeEnd: { type: DataTypes.STRING },
  },
  { freezeTableName: true }
);

const mdmThenPartScenario = sequelize.define(
  "Zigbee_ThenPartScenario",
  {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      unique: true,
    },

    ieeeAdd: { type: DataTypes.STRING },
    type: { type: DataTypes.INTEGER },
    property: { type: DataTypes.STRING },
    propertyType: { type: DataTypes.STRING },
    numValue: { type: DataTypes.INTEGER },
    binValue: { type: DataTypes.STRING },
    voiceCmdId: { type: DataTypes.STRING },
  },
  { freezeTableName: true }
);

mdmSmartScenario.hasMany(mdmIfPartScenario, {
  sourceKey: "id",
  foreignKey: "scenarioID",
  as: "ifScenario",
  onDelete: "CASCADE",
});

mdmSmartScenario.hasMany(mdmThenPartScenario, {
  sourceKey: "id",
  foreignKey: "scenarioID",
  as: "thenScenario",
  onDelete: "CASCADE",
});

module.exports = { mdmSmartScenario, mdmIfPartScenario, mdmThenPartScenario };
