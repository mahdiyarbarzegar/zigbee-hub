const DevicesController = require("../../controller/devices.controller");
const NetworkController = require("../../controller/network.controller");
var eventRouter = require("./event.route");
var responseRouter = require("./response.route");
var deviceRouter = require("./devices.route");

module.exports = {
  async function(topic, payload, packet, scenario_smph, deviceList_smph) {
    try {
      const header_topic = topic.split("/").slice(0, 2).join("/");
      //const body_topic = topic.split('/').slice(2).join('/');
      //console.log(JSON.parse(payload.toString()));
      //console.log(`Topic: ${topic}, Message: ${payload}, QoS: ${packet.qos}`);

      switch (header_topic) {
        case "bridge/info": {
          NetworkController.networkInfoUpdate(JSON.parse(payload.toString()));
          break;
        }
        case "bridge/devices": {
          console.log("bridge/devices");
          deviceList_smph.acquire().then(() => {
            DevicesController.updateDevices(
              JSON.parse(payload.toString())
            ).then(() => {
              deviceList_smph.release();
            });
          });
          break;
        }
        case "bridge/event": {
          console.log("bridge/event");
          eventRouter.function(JSON.parse(payload.toString()));
          break;
        }
        case "bridge/response": {
          var respTopic = topic.split("/").slice(2).join("/");
          console.log(respTopic);
          responseRouter.function(respTopic, JSON.parse(payload.toString()));
          break;
        }
        default: {
          // routing for friendly name of devices
          var deviceRoute = topic;
          console.log(deviceRoute);
          deviceRouter.function(
            deviceRoute,
            JSON.parse(payload.toString()),
            scenario_smph
          );

          break;
        }
      }
    } catch (error) {
      console.log(error);
    }
  },
};
