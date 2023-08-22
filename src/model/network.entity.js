const { Sequelize, DataTypes, DATE } = require("sequelize");
const { sequelize } = require("./base.entity");

const mdmNETModel = sequelize.define(
  "Zigbee_Network",
  {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
      unique: true,
    },

    version: DataTypes.STRING,
    commit: DataTypes.STRING,
    coordinator_ieeeAdd: { type: DataTypes.STRING, unique: true },
    coordinator_type: DataTypes.STRING,
    network_channel: DataTypes.INTEGER,
    network_panId: DataTypes.INTEGER,
    log_level: DataTypes.STRING,
    permit_join: { type: DataTypes.BOOLEAN, defaultValue: false },
    permit_join_timeout: { type: DataTypes.INTEGER, defaultValue: 60 },
    restart_required: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { freezeTableName: true }
);

module.exports = { mdmNETModel };
