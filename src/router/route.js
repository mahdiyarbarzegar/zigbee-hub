var z2mRouter = require("./zigbee2mqtt/z2m.route");
var zhRouter = require("./zigbee_hub/zh.route");
const { RESET_FACTORY_SIGNAL } = require("../utils/setting.utils");

const __prefix_z2m_topic = `${process.env.ZIGBEE_HUB_BROKER_MAIN_TOPIC}`;
const __prefix_server_topic = `${process.env.ZIGBEE_HUB_BROKER_SERVER_TOPIC}`;
const __prefix_reset_topic = `${process.env.ZIGBEE_HUB_BROKER_RESET_TOPIC}`;

module.exports = {
  router: async function (
    topic,
    payload,
    packet,
    DevicesController,
    NetworkController,
    SettingController,
    scenario_smph,
    deviceList_smph
  ) {
    try {
      //console.log(JSON.parse(payload.toString()));
      //console.log(`Topic: ${topic}, Message: ${payload}, QoS: ${packet.qos}`);
      const header_topic = topic.split("/")[0];
      const body_topic = topic.split("/").slice(1).join("/");

      switch (header_topic) {
        case __prefix_z2m_topic: {
          z2mRouter.function(
            body_topic,
            payload,
            packet,
            DevicesController,
            NetworkController,
            SettingController,
            scenario_smph,
            deviceList_smph
          );
          break;
        }
        case __prefix_server_topic: {
          zhRouter.function(
            body_topic,
            payload,
            packet,
            DevicesController,
            NetworkController,
            SettingController
          );
          break;
        }
        case __prefix_reset_topic: {
          RESET_FACTORY_SIGNAL = true;
          break;
        }
        default: {
          break;
        }
      }
    } catch (error) {
      console.log(error);
    }
  },
};
