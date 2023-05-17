const DevicesController = require("../controller/devices");

const __prefix_topic = `${process.env.BROKER_MAIN_TOPIC}/`;

module.exports = {
  router: async function (topic, payload, packet) {
    try {
      //console.log(JSON.parse(payload.toString()));
      //console.log(`Topic: ${topic}, Message: ${payload}, QoS: ${packet.qos}`);

      switch (topic) {
        case __prefix_topic + "bridge/devices": {
          DevicesController.updateDevices(JSON.parse(payload.toString()));
          break;
        }
      }
    } catch (error) {
      //console.log(error);
    }
  },
};
