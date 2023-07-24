const DevicesController = require("../../controller/devices.controller");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../../model/devices.entity");

module.exports = {
  async function(payload) {
    console.log(payload);
    let event = payload.type;
    switch (event) {
      case "device_joined": {
        DevicesController.joinedDevice(
          payload.data.friendly_name,
          payload.data.ieee_address
        );
        break;
      }
      case "device_announce": {
        break;
      }
      case "device_interview": {
        if (payload.data.status == "successful") {
          DevicesController.interviewedDevice(
            payload.data.friendly_name,
            payload.data.ieee_address,
            payload.data.definition.model
          );
        }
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
