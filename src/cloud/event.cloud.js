require("dotenv").config();
const Cloud = require("../cloud/cloud");
var app = require("../cloud/router/cloud.route");

module.exports = async function (client) {
  client.on("connect", function (connack) {
    console.log(`Connected to the cloud.`);

    Cloud.connected = true;

    Cloud.subscribe(`${process.env.CLOUD_GATEWAY_TOPIC}/#`, 0);
  });

  client.on("reconnect", function () {
    console.log("Reconnecting to cloud...");
  });

  client.on("close", function () {
    console.log("Disconnected from cloud");

    Cloud.connected = false;
  });

  client.on("error", function (error) {
    console.log(error);
  });

  client.on("message", function (topic, payload, packet) {
    app.router(topic, payload, packet);
  });
};
