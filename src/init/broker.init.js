const Event = require("../broker/event.broker");

module.exports = async function (
  Broker,
  DevicesController,
  NetworkController,
  SettingController,
  Semaphores
) {
  try {
    const url = `mqtt://${process.env.ZIGBEE_HUB_HOST}:${process.env.ZIGBEE_HUB_PORT}`;

    const options = {
      clean: true,
      connectTimeout: 4000,
    };

    Broker.connect(url, options).then(() => {
      Event(
        Broker,
        DevicesController,
        NetworkController,
        SettingController,
        Semaphores.scenario_smph,
        Semaphores.deviceList_smph
      );
    });
  } catch (error) {
    console.log(error);
  }
};
