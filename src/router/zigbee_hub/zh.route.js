const DevicesController = require("../../controller/devices.controller");
const NetworkController = require("../../controller/network.controller");
const ScenarioController = require("../../controller/scenario.controller");
const SettingController = require("../../controller/setting.controller");

var deviceRouter = require("./devices.zh.route");

module.exports = {
  async function(topic, payload, packet) {
    try {
      switch (topic) {
        case "setting": {
          console.log(JSON.parse(payload.toString()));
          SettingController.submitSetting(JSON.parse(payload.toString()));
          break;
        }
        case "network/permit_join": {
          console.log(JSON.parse(payload.toString()));
          NetworkController.permitJoin(JSON.parse(payload.toString()));
          break;
        }
        case "network/on_off": {
          console.log(JSON.parse(payload.toString()));
          NetworkController.onOffModule(JSON.parse(payload.toString()));
          break;
        }
        case "network/restart": {
          NetworkController.restart();
          break;
        }
        case "group/modify": {
          console.log(JSON.parse(payload.toString()));
          NetworkController.modifyGroupName(JSON.parse(payload.toString()));
          break;
        }
        case "smart/add": {
          console.log(JSON.parse(payload.toString()));
          ScenarioController.addScenario(JSON.parse(payload.toString()));
          break;
        }
        case "smart/delete": {
          console.log(JSON.parse(payload.toString()));
          ScenarioController.deleteScenario(JSON.parse(payload.toString()));
          break;
        }
        case "smart/active": {
          console.log(JSON.parse(payload.toString()));
          ScenarioController.activeScenario(JSON.parse(payload.toString()));
          break;
        }
        default: {
          // routing for friendly name of devices
          var deviceRoute = topic;
          console.log(deviceRoute);
          deviceRouter.function(deviceRoute, JSON.parse(payload.toString()));
          break;
        }
      }
    } catch (error) {
      console.log(error);
    }
  },
};
