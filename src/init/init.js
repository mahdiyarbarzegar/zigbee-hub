const InitHardware = require("../../src/init/hardware.init");
const InitBroker = require("../../src/init/broker.init");
const InitCloud = require("../../src/init/cloud.init");

module.exports = async function (
  Cloud,
  CloudDevices,
  Broker,
  DevicesController,
  NetworkController,
  SettingController,
  Semaphores
) {
  try {
    await InitHardware();
    await InitBroker(
      Broker,
      DevicesController,
      NetworkController,
      SettingController,
      Semaphores
    );
    await InitCloud(Cloud);

    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};
