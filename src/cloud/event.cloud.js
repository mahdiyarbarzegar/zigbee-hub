require("dotenv").config();

var app = require("../cloud/router/cloud.route");
const CloudDevices_t = require("../cloud/devices/devices.cloud");

module.exports = async function (Cloud, rpcCmds_queue) {
  Cloud.client.on("connect", function (connack) {
    console.log(`Connected to the cloud.`);

    Cloud.connected = true;
    console.log(
      "//////////// Cloud client id: ",
      Cloud.client.options.clientId
    );

    Cloud.subscribe(`${process.env.ZIGBEE_HUB_CLOUD_GATEWAY_TOPIC}/#`, 0);
    const CloudDevices = new CloudDevices_t(Cloud);
    CloudDevices.connectAllDevices();
  });

  Cloud.client.on("reconnect", function () {
    console.log("Reconnecting to cloud...");
  });

  Cloud.client.on("close", function () {
    console.log("Disconnected from cloud");

    Cloud.connected = false;
  });

  Cloud.client.on("error", function (error) {
    console.log(error);

    Cloud.connected = false;
  });

  Cloud.client.on("message", function (topic, payload, packet) {
    app.router(topic, payload, packet, rpcCmds_queue);
  });
};
