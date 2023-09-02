const ScenarioController_t = require("../../controller/scenario.controller");

const ScenarioController = new ScenarioController_t();

var deviceRouter = require("./devices.zh.route");

module.exports = {
  async function(
    topic,
    payload,
    packet,
    DevicesController,
    NetworkController,
    SettingController
  ) {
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
          deviceRouter.function(
            deviceRoute,
            JSON.parse(payload.toString()),
            DevicesController,
            NetworkController
          );
          break;
        }
      }
    } catch (error) {
      console.log(error);
    }
  },
};
