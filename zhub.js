require("dotenv").config();

const {
  Cloud,
  CloudDevices,
  Broker,
  DevicesController,
  NetworkController,
  SettingController,
  Semaphores,
} = require("./src/init/modules.init");

const Init = require("./src/init/init");
const HardwareProcessor = require("./src/processor/hardware.processor");
const ScenarioProcessor = require("./src/processor/scenario.processor");

Init(
  Cloud,
  CloudDevices,
  Broker,
  DevicesController,
  NetworkController,
  SettingController,
  Semaphores
).then((resp) => {
  if (resp) {
    HardwareProcessor();
    ScenarioProcessor(DevicesController, Semaphores);
  }
});
