require("dotenv").config();
const { Sequelize, DataTypes } = require("sequelize");
const { sequelize } = require("../model/base.entity");
const Broker = require("../broker/mqtt.broker");
const Cloud = require("../cloud/cloud");
var CloudEvent = require("../cloud/event.cloud");
const { mdmNETModel } = require("../model/network.entity");
const { mdmSettingModel } = require("../model/setting.entity");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../model/devices.entity");
const { MDM_SETTING_SCHEMAS } = require("../validator/setting.validator");
const paramValidator = require("validator");
const Validator = require("jsonschema").Validator;
const v = new Validator();

const __prefix_topic = `${process.env.BROKER_MAIN_TOPIC}/`;

class SettingController {
  constructor() {}

  validateBySchema(json, schema) {
    let resp = v.validate(json, schema);
    return { val: resp.valid, err: resp.errors };
  }

  validateByIpPort(ipPort) {
    if (
      ipPort.match(
        /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?):(6553[0-5]|655[0-2][0-9]|65[0-4][0-9][0-9]|6[0-4][0-9][0-9][0-9][0-9]|[1-5](\d){4}|[1-9](\d){0,3})$/g
      ) == null
    ) {
      return false;
    } else return true;
  }

  validateByURLParam(url) {
    return paramValidator.isURL(url);
  }

  async submitSetting(payload) {
    try {
      let tmp = this.validateBySchema(
        payload,
        MDM_SETTING_SCHEMAS.zigbeeSettingSchema
      );
      if (!tmp.val) throw tmp;

      if (payload.url) {
      }

      let fzig = await mdmSettingModel.findOne({
        order: [["createdAt", "DESC"]],
      });

      for (const item in payload) {
        fzig[item] = payload[item];
      }

      await fzig.save();

      if (payload.cloudConnect) {
        const isIpPort = this.validateByIpPort(payload.cloudUrl);
        const isUrl = this.validateByURLParam(payload.cloudUrl);

        if (!isIpPort && !isUrl)
          throw `The Cloud URL ${payload.cloudUrl} is incorrect.`;

        if (payload.cloudAcsToken == null)
          throw `The Cloud Access Token is null`;

        let url = "";

        if (isIpPort) url = `mqtt://${payload.cloudUrl}`;
        else if (isUrl) url = payload.cloudUrl;

        console.log(url);

        const options = {
          username: payload.cloudAcsToken,
          clean: true,
          connectTimeout: 4000,
        };

        Cloud.connect(url, options).then((client) => {
          CloudEvent(client);
        });
      } else Cloud.disconnect();
    } catch (error) {
      console.log(error);
    }
  }
}

module.exports = new SettingController();
