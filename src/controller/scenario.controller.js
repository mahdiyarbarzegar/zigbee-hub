require("dotenv").config();
const { Sequelize, DataTypes } = require("sequelize");
const { sequelize } = require("../model/base.entity");
const Broker = require("../broker/mqtt.broker");
const { mdmNETModel } = require("../model/network.entity");
const {
  mdmSmartScenario,
  mdmIfPartScenario,
  mdmThenPartScenario,
} = require("../model/smart.entity");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../model/devices.entity");
const { SCENARION_CONSTANT } = require("../utils/scenario.utils");
const { MDM_ZIGBEE_SCHEMAS } = require("../validator/scenario.validator");
const Validator = require("jsonschema").Validator;
const v = new Validator();

class ScenarioController {
  constructor() {}

  validateBySchema(json, schema) {
    let resp = v.validate(json, schema);
    return { val: resp.valid, err: resp.errors };
  }

  async addScenario(data) {
    try {
      let scenario = await mdmSmartScenario.create({
        isActive: true,
        title: data.title,
        expireAt: data.expireAt,
        isExpired: false,
      });

      for (const item of data.ifPart) {
        item["scenarioID"] = scenario.id;
      }
      for (const item of data.thenPart) {
        item["scenarioID"] = scenario.id;
      }

      await mdmIfPartScenario.bulkCreate(data.ifPart);
      // for (let i = 0; i < data.ifPart.length; i++) {
      //   data.ifPart[i]["row"] = i;
      //   await mdmIfPartScenario.create(data.ifPart[i]);
      // }
      await mdmThenPartScenario.bulkCreate(data.thenPart);
    } catch (error) {
      console.log(error);
    }
  }

  async deleteScenario(data) {
    try {
      await mdmSmartScenario.destroy({ where: { id: data.id } });
    } catch (error) {
      console.log(error);
    }
  }

  async activeScenario(payload) {
    try {
      let tmp = this.validateBySchema(
        payload,
        MDM_ZIGBEE_SCHEMAS.zigbeeActiveScenarioSchema
      );
      if (!tmp.val) throw tmp;

      await mdmSmartScenario.update(
        { active: payload.setActive },
        { where: { id: payload.id } }
      );
    } catch (error) {
      console.log(error);
    }
  }
}

module.exports = new ScenarioController();
