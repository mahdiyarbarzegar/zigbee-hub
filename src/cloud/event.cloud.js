require("dotenv").config();

var app = require("../cloud/router/cloud.route");
const CloudDevices_t = require("../cloud/devices/devices.cloud");
const { ZIGBEE_CLOUD_CONNECTION_STATE } = require("../utils/setting.utils");
const __prefix_server_topic = `${process.env.ZIGBEE_HUB_BROKER_SERVER_TOPIC}/`;

module.exports = async function (Cloud, Broker, rpcCmds_queue) {
  Cloud.client.on("connect", function (connack) {
    console.log(`Connected to the cloud.`);

    Cloud.connected = true;
    console.log(
      "//////////// Cloud client id: ",
      Cloud.client.options.clientId
    );

    Cloud.subscribe(`${process.env.ZIGBEE_HUB_CLOUD_GATEWAY_TOPIC}/#`, 0);
    cloudStatusReport(Broker, ZIGBEE_CLOUD_CONNECTION_STATE.CONNECTED);
    const CloudDevices = new CloudDevices_t(Cloud);
    CloudDevices.connectAllDevices();
  });

  Cloud.client.on("reconnect", function () {
    console.log("Reconnecting to cloud...");
    cloudStatusReport(Broker, ZIGBEE_CLOUD_CONNECTION_STATE.CONNECTING);
  });

  Cloud.client.on('offline', () => {
    console.log('MQTT client is offline...');
  
    // Handle offline state and attempt to reconnect
    Cloud.client.reconnect();
  });

  Cloud.client.on("close", function () {
    console.log("Disconnected from cloud");
    Cloud.connected = false;
    cloudStatusReport(Broker, ZIGBEE_CLOUD_CONNECTION_STATE.DISCONNECTED);
  });

  Cloud.client.on("error", function (error) {
    console.log(error);

    Cloud.connected = false;
  });

  Cloud.client.on("message", function (topic, payload, packet) {
    app.router(topic, payload, packet, Cloud, rpcCmds_queue);
  });
};

async function cloudStatusReport(broker, status) {
  try {
    let message = { status: status };

    await broker.publish(
      __prefix_server_topic + "event/cloudStatus",
      JSON.stringify(message),
      0,
      false,
      function (error) {
        if (error) {
          console.log(error);
        } else {
          console.log(
            `cloud status event with status ${message.status} published successfully.`
          );
        }
      }
    );
  } catch (error) {
    console.log(error);
  }
}
