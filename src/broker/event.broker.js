require("dotenv").config();
const Broker = require("../broker/mqtt.broker");
var app = require("../router/route");

module.exports = async function (client, scenario_smph, deviceList_smph) {
  client.on("connect", function (connack) {
    console.log(`Connected to the broker.`);

    Broker.connected = true;

    Broker.subscribe(`${process.env.BROKER_MAIN_TOPIC}/#`, 0);
    Broker.subscribe(`${process.env.BROKER_SERVER_TOPIC}/#`, 0);
  });

  client.on("reconnect", function () {
    console.log("Reconnecting...");
  });

  client.on("close", function () {
    console.log("Disconnected");

    Broker.connected = false;
  });

  client.on("error", function (error) {
    console.log(error);
  });

  client.on("message", function (topic, payload, packet) {
    app.router(topic, payload, packet, scenario_smph, deviceList_smph);
  });
};
