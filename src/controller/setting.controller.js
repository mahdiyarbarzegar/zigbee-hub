require("dotenv").config();
const { Sequelize, DataTypes } = require("sequelize");
const { sequelize } = require("../model/base.entity");

var CloudEvent = require("../cloud/event.cloud");
const { mdmNETModel } = require("../model/network.entity");
const { mdmSettingModel } = require("../model/setting.entity");

const { MDM_SETTING_SCHEMAS } = require("../validator/setting.validator");
const paramValidator = require("validator");
const Validator = require("jsonschema").Validator;
const v = new Validator();
const __prefix_server_topic = `${process.env.ZIGBEE_HUB_BROKER_SERVER_TOPIC}/`;

module.exports = class SettingController {
  constructor(cloud, broker, rpcCmds_queue) {
    this.Cloud = cloud;
    this.Broker = broker;
    this.rpcCmds_queue = rpcCmds_queue;
  }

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

  validateByURLParam(url, requireProtocol) {
    return paramValidator.isURL(url, { require_protocol: requireProtocol });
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

      if (payload.cloudConnect) {
        const isIpPort = this.validateByIpPort(payload.cloudUrl);
        const isUrl = this.validateByURLParam(payload.cloudUrl, false);
        const isUrlwithProtocol = this.validateByURLParam(
          payload.cloudUrl,
          true
        );

        if (!isIpPort && !isUrl)
          throw `The Cloud URL ${payload.cloudUrl} is incorrect.`;

        if (payload.cloudAcsToken == null)
          throw `The Cloud Access Token is null`;

        let url = "";

        if (isUrlwithProtocol) {
          url = payload.cloudUrl;
        } else {
          if (isIpPort) url = `mqtt://${payload.cloudUrl}`;
          else url = `https://${payload.cloudUrl}`;
        }

        console.log(url);

        await fzig.save();

        const options = {
          username: payload.cloudAcsToken,
          password: payload.cloudPassword,
          clean: true,
          keepalive: 0,
          connectTimeout: 4000,
        };

        if (
          (fzig.cloudUrl != payload.cloudUrl ||
            fzig.cloudAcsToken != payload.cloudAcsToken ||
            fzig.cloudPassword != payload.cloudPassword) &&
          this.Cloud.connected == true
        ) {
          await this.Cloud.disconnect();

          await this.Cloud.connect(url, options).then(() => {
            CloudEvent(this.Cloud, this.Broker, this.rpcCmds_queue);
          });
        } else if (this.Cloud.connected == false) {
          await this.Cloud.connect(url, options).then(() => {
            CloudEvent(this.Cloud, this.Broker, this.rpcCmds_queue);
          });
        }
      } else await this.Cloud.disconnect();

      for (const item in payload) {
        fzig[item] = payload[item];
      }
    } catch (error) {
      console.log(error);
    }
  }
};
