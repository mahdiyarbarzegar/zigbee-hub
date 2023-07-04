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

class ScenarioController {
  constructor() {}

  async addScenario(data) {
    try {
      let scenario = await mdmSmartScenario.create({
        isActive: false,
        title: data.title,
        hasExpiration: data.hasExpiration,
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
      await mdmThenPartScenario.bulkCreate(data.thenPart);
    } catch (error) {
      console.log(error);
    }
  }

  async deleteScenario(data) {
    try {
      await mdmSmartScenario.destroy({ where: { id: data.id } });
      await mdmIfPartScenario.destroy({ where: { scenarioID: data.id } });
      await mdmThenPartScenario.destroy({ where: { scenarioID: data.id } });
    } catch (error) {
      console.log(error);
    }
  }
}

module.exports = new ScenarioController();
