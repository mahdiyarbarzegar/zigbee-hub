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

  async sendDeviceAttributes(ieeeAdd) {
    try {
      let fdata = await MDM_DATABASE_MODEL.mdmDEVOVModel.findOne({
        where: { ieeeAdd: ieeeAdd },
        attributes: [
          "name",
          "group",
          "model",
          "vendor",
          "powerSource",
          "type",
          "description",
        ],
      });

      if (fdata == null) return false;

      let msg = {
        device: null,
        data: {},
      };

      msg.device = fdata.name;
      msg.data["ieeeAdd"] = ieeeAdd;
      msg.data["group"] = fdata.group;
      msg.data["model"] = fdata.model;
      msg.data["vendor"] = fdata.vendor;
      msg.data["powerSource"] = fdata.powerSource;
      msg.data["type"] = fdata.type;
      msg.data["description"] = fdata.description;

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
            console.log(`Device attribute ${fdata.name} send to the cloud.`);
            console.log(msg);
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

  async sendDeviceTelemetry(ieeeAdd, deviceName) {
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
        [deviceName]: [{ ts: null, values: {} }],
      };

      msg[deviceName][0].ts = new Date(fdata[0]["updatedAt"]).getTime();
      for (const attr in fdata[0])
        if (!["id", "createdAt", "updatedAt"].includes(attr))
          msg[deviceName][0].values[attr] = fdata[0][attr];

      let resp_mqtt = await this.Cloud.publish(
        __prefix_cloud_topic + "telemetry",
        JSON.stringify(msg),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
            return false;
          } else {
            console.log(`Device telemetry ${deviceName} sent to the cloud.`);
            console.log(msg);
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
