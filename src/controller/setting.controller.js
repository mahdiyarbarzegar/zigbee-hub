require("dotenv").config();
const { Sequelize, DataTypes } = require("sequelize");
const { sequelize } = require("../model/base.entity");
const Broker = require("../broker/mqtt.broker");
const { mdmNETModel } = require("../model/network.entity");
const { mdmSettingModel } = require("../model/setting.entity");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../model/devices.entity");
const { MDM_SETTING_SCHEMAS } = require("../validator/setting.validator");
const Validator = require("jsonschema").Validator;
const v = new Validator();

const __prefix_topic = `${process.env.BROKER_MAIN_TOPIC}/`;

class SettingController {
  constructor() {}

  validateBySchema(json, schema) {
    let resp = v.validate(json, schema);
    return { val: resp.valid, err: resp.errors };
  }

  async submitSetting(payload) {
    try {
      let tmp = this.validateBySchema(
        payload,
        MDM_SETTING_SCHEMAS.zigbeeSettingSchema
      );
      if (!tmp.val) throw tmp;

      let fzig = await mdmSettingModel.findOne({
        order: [["createdAt", "DESC"]],
      });

      for (const item in payload) {
        fzig[item] = payload[item];
      }

      await fzig.save();
    } catch (error) {
      console.log(error);
    }
  }
}

module.exports = new SettingController();
