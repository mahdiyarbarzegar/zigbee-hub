var app = require("../router/route");

module.exports = async function (
  Broker,
  DevicesController,
  NetworkController,
  SettingController,
  scenario_smph,
  deviceList_smph
) {
  Broker.client.on("connect", function (connack) {
    console.log(`Connected to the broker.`);

    Broker.connected = true;

    Broker.subscribe(`${process.env.ZIGBEE_HUB_BROKER_MAIN_TOPIC}/#`, 0);
    Broker.subscribe(`${process.env.ZIGBEE_HUB_BROKER_SERVER_TOPIC}/#`, 0);
    Broker.subscribe(`${process.env.ZIGBEE_HUB_BROKER_RESET_TOPIC}/#`, 0);
  });

  Broker.client.on("reconnect", function () {
    console.log("Reconnecting...");
  });

  Broker.client.on("close", function () {
    console.log("Disconnected");

    Broker.connected = false;
  });

  Broker.client.on("error", function (error) {
    console.log(error);
  });

  Broker.client.on("message", function (topic, payload, packet) {
    app.router(
      topic,
      payload,
      packet,
      DevicesController,
      NetworkController,
      SettingController,
      scenario_smph,
      deviceList_smph
    );
  });
};
