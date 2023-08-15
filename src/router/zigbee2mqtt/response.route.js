const DevicesController = require("../../controller/devices.controller");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../../model/devices.entity");

module.exports = {
  async function(topic, payload) {
    try {
      console.log(payload);
      let resp = topic.split("/")[0];
      switch (resp) {
        case "device": {
          let resp_in = topic.split("/")[1];
          switch (resp_in) {
            case "remove": {
              DevicesController.removedDevice(payload);
              break;
            }
          }
          break;
        }
        case "permit_join": {
          DevicesController.permitJoinResp(payload);
          break;
        }
        default:
      }
    } catch (error) {
      console.log(error);
    }
  },
};
