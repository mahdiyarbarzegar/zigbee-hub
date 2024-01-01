require("dotenv").config();

const {
  Cloud,
  CloudDevices,
  Broker,
  DevicesController,
  NetworkController,
  SettingController,
  Semaphores,
  Queues,
} = require("./src/init/modules.init");

const Init = require("./src/init/init");
const HardwareProcessor = require("./src/processor/hardware.processor");
const ScenarioProcessor = require("./src/processor/scenario.processor");
const RpcProccessor = require("./src/processor/rpc.proccessor");

Init(
  Cloud,
  CloudDevices,
  Broker,
  DevicesController,
  NetworkController,
  SettingController,
  Semaphores,
  Queues
).then((resp) => {
  if (resp) {
    HardwareProcessor();
    ScenarioProcessor(DevicesController, Semaphores);
    RpcProccessor(Cloud, DevicesController, Queues.rpcCmds_queue);
  }
});
