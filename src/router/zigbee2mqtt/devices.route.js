const DevicesController = require("../../controller/devices.controller");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../../model/devices.entity");

module.exports = {
  async function(deviceRoute, payload, scenario_smph) {
    try {
      for (devName of MDM_DEVICE_LIST.mdmDEVList) {
        if (deviceRoute == devName) {
          for (item in MDM_DATABASE_MODEL.memDATAHISModel) {
            if (
              MDM_DATABASE_MODEL.memDATAHISModel[item].name ==
              deviceRoute + "_DataHis"
            ) {
              DevicesController.getDataDevice(deviceRoute, item, payload).then(
                () => {
                  scenario_smph.release();
                }
              );
            }
          }
        } else if (deviceRoute == devName + "/availability") {
          console.log(payload);
          let friendlyName = deviceRoute.split("/")[0];
          DevicesController.getAvailability(friendlyName, payload);
        }
      }
    } catch (error) {
      console.log(error);
    }
  },
};
