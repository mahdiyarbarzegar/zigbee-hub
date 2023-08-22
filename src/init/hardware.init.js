const { Sequelize, DataTypes } = require("sequelize");
const util = require("util");
const exec = util.promisify(require("child_process").exec);

const { sequelize } = require("../model/base.entity");
const Broker = require("../broker/mqtt.broker");

const { mdmSettingModel } = require("../model/setting.entity");
const { mdmNETModel } = require("../model/network.entity");

module.exports = async function () {
  try {
    await init_powerModule();
  } catch (error) {
    console.log(error);
  }
};

async function init_powerModule() {
  try {
    // run script to turn on module

    // update setting table
    let fset = await mdmSettingModel.findOne({
      order: [["updatedAt", "DESC"]],
    });

    fset.setOn = true;
    fset.isOn = true;

    await fset.save();
  } catch (error) {
    console.log(error);
  }
}
