const DevicesController = require("../controller/devices.controller");
const NetworkController = require("../controller/network.controller");
var eventRouter = require("./event.route");
var responseRouter = require("./response.route");
var deviceRouter = require("./devices.route");

const __prefix_topic = `${process.env.BROKER_MAIN_TOPIC}/`;

module.exports = {
  router: async function (topic, payload, packet) {
    try {
      //console.log(JSON.parse(payload.toString()));
      //console.log(`Topic: ${topic}, Message: ${payload}, QoS: ${packet.qos}`);

      switch (topic) {
        case __prefix_topic + "bridge/info": {
          NetworkController.networkInfoUpdate(JSON.parse(payload.toString()));
          break;
        } 
        case __prefix_topic + "bridge/devices": {
          console.log("bridge/devices");
          //console.log(JSON.parse(payload.toString()));
          DevicesController.updateDevices(JSON.parse(payload.toString()));
          break;
        }
        case __prefix_topic + "bridge/event": {
          console.log("bridge/event");
          eventRouter.function(JSON.parse(payload.toString()));
          break;
        }
        case __prefix_topic + "bridge/response":{
          var respTopic = topic.split("/").slice(3).join("/");
          console.log(respTopic);
          responseRouter.function(respTopic, JSON.parse(payload.toString()));
          break;
        }
        default: {
          // routing for friendly name of devices
          var deviceRoute = topic.split("/").slice(1).join("/");
          console.log(deviceRoute);
          deviceRouter.function(deviceRoute, JSON.parse(payload.toString()));
          break;
        }
      }
    } catch (error) {
      //console.log(error);
    }
  },
};
