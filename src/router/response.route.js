const DevicesController = require("../controller/devices.controller");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../model/devices.entity");

module.exports = {
  async function(topic, payload) {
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
      case "device_announce": {
        break;
      }
      case "device_interview": {
        break;
      }
      case "device_leave": {
        DevicesController.leaveDevice(
          payload.data.ieee_address,
          payload.data.friendly_name
        );
        break;
      }
      default:
    }
  },
};
