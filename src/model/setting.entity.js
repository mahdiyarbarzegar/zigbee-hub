const { Sequelize, DataTypes, DATE } = require("sequelize");
const { sequelize } = require("./base.entity");
const { SETTING_CONST } = require("../utils/setting.utils");

const mdmSettingModel = sequelize.define(
  "Zigbee_Setting",
  {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      unique: true,
    },

    isOn: { type: DataTypes.BOOLEAN, defaultValue: false, allowNull: false },
    setOn: { type: DataTypes.BOOLEAN, defaultValue: false, allowNull: false },
    homePlan: DataTypes.STRING,
    saveDataTimeWindow: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    timeWindow: {
      type: DataTypes.INTEGER,
      defaultValue: SETTING_CONST.SAVE_DATA_TIME_WINDOW.minimum,
      allowNull: false,
      validate: {
        min: SETTING_CONST.SAVE_DATA_TIME_WINDOW.minimum,
        max: SETTING_CONST.SAVE_DATA_TIME_WINDOW.maximum,
      },
    },
    cloudConnect: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    cloudUrl: { type: DataTypes.STRING },
    cloudAcsToken: { type: DataTypes.STRING },
    cloudPassword: { type: DataTypes.STRING },
  },
  { freezeTableName: true }
);

module.exports = { mdmSettingModel };
