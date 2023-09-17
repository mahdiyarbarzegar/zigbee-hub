const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../../model/devices.entity");
const { sequelize } = require("../../model/base.entity");

const __prefix_cloud_topic = `${process.env.ZIGBEE_HUB_CLOUD_GATEWAY_TOPIC}/`;

module.exports = class CloudDevices {
  constructor(Cloud) {
    this.Cloud = Cloud;
  }

  async connectDevice(deviceName) {
    try {
      let msg = { device: deviceName };

      let resp_mqtt = await this.Cloud.publish(
        __prefix_cloud_topic + "connect",
        JSON.stringify(msg),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
            return false;
          } else {
            console.log(
              `Device connect command for device ${deviceName} send to the cloud.`
            );
            return true;
          }
        }
      );

      return resp_mqtt;
    } catch (error) {
      console.log(error);
      return false;
    }
  }

  async disconnectDevice(deviceName) {
    try {
      let msg = { device: deviceName };

      let resp_mqtt = await this.Cloud.publish(
        __prefix_cloud_topic + "disconnect",
        JSON.stringify(msg),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
            return false;
          } else {
            console.log(
              `Device disconnect command for device ${deviceName} send to the cloud.`
            );
            return true;
          }
        }
      );

      return resp_mqtt;
    } catch (error) {
      console.log(error);
      return false;
    }
  }

  async sendDeviceAttributes(ieeeAdd, deviceName) {
    try {
      let fdata = await sequelize
        .getQueryInterface()
        .select(null, `${ieeeAdd}_DataHis`, {
          order: [["createdAt", "DESC"]],
          limit: 1,
        })
        .then((row) => {
          return row;
        })
        .catch((err) => {
          console.log(err);
          return [];
        });

      if (fdata.length == 0) return false;

      let msg = {
        [deviceName]: {},
      };

      for (const attr in fdata[0])
        if (!["id", "createdAt", "updatedAt"].includes(attr))
          msg[deviceName][attr] = fdata[0][attr];

      let resp_mqtt = await this.Cloud.publish(
        __prefix_cloud_topic + "attributes",
        JSON.stringify(msg),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
            return false;
          } else {
            console.log(`Device attribute ${msg} send to the cloud.`);
            return true;
          }
        }
      );

      return resp_mqtt;
    } catch (error) {
      console.log(error);
      return false;
    }
  }
};
