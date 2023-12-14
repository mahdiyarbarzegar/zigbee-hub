const mqtt = require("mqtt");
const Cloud_t = require("../cloud/cloud");
const CloudDevices_t = require("../cloud/devices/devices.cloud");
const Broker_t = require("../broker/mqtt.broker");
const DeviceController_t = require("../controller/devices.controller");
const NetworkController_t = require("../controller/network.controller");
const SettingController_t = require("../controller/setting.controller");
const Semaphore_t = require("../utils/semaphore.utils");

const Cloud = new Cloud_t(mqtt);
const CloudDevices = new CloudDevices_t(Cloud);
const Broker = new Broker_t(mqtt);
const NetworkController = new NetworkController_t(Broker);
const DevicesController = new DeviceController_t(
  Broker,
  NetworkController,
  CloudDevices
);
const SettingController = new SettingController_t(Cloud, Broker);

let scenario_smph = new Semaphore_t.Semaphore(1);
let deviceList_smph = new Semaphore_t.Semaphore(1);

let Semaphores = {
  scenario_smph,
  deviceList_smph,
};

module.exports = {
  Cloud,
  CloudDevices,
  Broker,
  DevicesController,
  NetworkController,
  SettingController,
  Semaphores,
};
