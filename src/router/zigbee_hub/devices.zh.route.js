const DevicesController = require("../../controller/devices.controller");
const NetworkController = require("../../controller/network.controller");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../../model/devices.entity");

module.exports = {
  async function(deviceRoute, payload) {
    let friendlyName = deviceRoute.split("/")[0];
    console.log(payload);

    // __prefix_topic + "${friendlyname}/*"
    for (devName of MDM_DEVICE_LIST.mdmDEVList) {
      //console.log(deviceRoute);
      if (deviceRoute == devName + "/set") {
        //console.log(devName);
        DevicesController.setCommandDevice(friendlyName, payload);
      } else if (deviceRoute == devName + "/remove") {
        NetworkController.removeDevice(friendlyName);
        //NetworkController.blockRemoveDevice(friendlyName);
        //NetworkController.forceRemoveDevice(friendlyName);
      } else if (deviceRoute == devName + "/verify") {
        DevicesController.verifyDevice(friendlyName);
      } else if (deviceRoute == devName + "/register") {
        DevicesController.registerDevice(friendlyName, payload);
      }
    }
  },
};
