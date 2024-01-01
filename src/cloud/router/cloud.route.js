const __prefix_cloud_rpc_topic = `${process.env.ZIGBEE_HUB_CLOUD_GATEWAY_TOPIC}`;

const CloudRpc = require("../rpc/rpc.cloud");

module.exports = {
  router: async function (topic, payload, packet, Cloud, Queues) {
    try {
      //console.log(topic);
      //console.log(JSON.parse(payload.toString()));

      const header_topic = topic
        .replace(__prefix_cloud_rpc_topic, "")
        .split("/")[1];

      switch (header_topic) {
        case "rpc": {
          CloudRpc.insertRpcCommand(Queues, JSON.parse(payload));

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
