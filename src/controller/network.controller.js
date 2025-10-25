require("dotenv").config();
const { Sequelize, DataTypes } = require("sequelize");
const { sequelize } = require("../model/base.entity");
const { mdmNETModel } = require("../model/network.entity");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../model/devices.entity");
const { timeEnd } = require("console");
const CloudDevices = require("../cloud/devices/devices.cloud");

const __prefix_topic = `${process.env.ZIGBEE_HUB_BROKER_MAIN_TOPIC}/`;

module.exports = class NetworkController {
  constructor(Broker) {
    this.Broker = Broker;
  }

  async networkInfoUpdate(payload) {
    try {
      console.log("Network Info Received.");

      mdmNETModel.upsert({
        version: payload.version,
        commit: payload.commit,
        coordinator_ieeeAdd: payload.coordinator.ieee_address,
        coordinator_type: payload.coordinator.type,
        network_channel: payload.network.channel,
        network_panId: payload.network.pan_id,
        log_level: payload.log_level,
        permit_join: payload.permit_join,
        permit_join_timeout: payload.permit_join
          ? payload.permit_join_timeout
          : 0,
        restart_required: payload.restart_required,
      });

      if (payload.restart_required) {
        this.restart();
      }
    } catch (error) {
      console.log(error);
    }
  }

  async permitJoinStatic(status) {
    try {
      let message;

      // if (status == "true") message = { value: true };
      // else message = { value: false };

      message = { value: false };

      let resp_mqtt = await this.Broker.publish(
        __prefix_topic + "bridge/request/permit_join",
        JSON.stringify(message),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
            return false;
          } else {
            console.log(
              `Message ${JSON.stringify(message)} published successfully.`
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

  async permitJoinByFriendlyName(status, friendlyName) {
    try {
      let message;

      if (status == true) message = { value: true, device: friendlyName };
      else message = { value: false, device: friendlyName };

      let resp_mqtt = this.Broker.publish(
        __prefix_topic + "bridge/request/permit_join",
        JSON.stringify(message),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
          } else {
            console.log(
              `Message ${JSON.stringify(message)} published successfully.`
            );
          }
        }
      );

      return resp_mqtt;
    } catch (error) {
      console.log(error);
      return error;
    }
  }

  async permitJoinByTimeout(status, timeout) {
    try {
      if (status == true) {
        let message;

        message = { value: true, time: timeout };

        let resp_mqtt = await this.Broker.publish(
          __prefix_topic + "bridge/request/permit_join",
          JSON.stringify(message),
          0,
          false,
          function (error) {
            if (error) {
              console.log(error);
              return false;
            } else {
              console.log(
                `Message ${JSON.stringify(message)} published successfully.`
              );
              return true;
            }
          }
        );

        return resp_mqtt;
      } else {
        return await this.permitJoinStatic("false");
      }
    } catch (error) {
      console.log(error);
      return false;
    }
  }

  async permitJoin(payload) {
    try {
      let fnet = await mdmNETModel.findOne({ order: [["createdAt", "DESC"]] });

      if (fnet.permit_join && fnet.permit_join_timeout > 0) return false;

      if (payload.hasOwnProperty("time")) {
        return await this.permitJoinByTimeout(payload.value, payload.time);
      } else if (payload.hasOwnProperty("device")) {
        return await this.permitJoinByFriendlyName(
          payload.value,
          payload.device
        );
      } else {
        return await this.permitJoinStatic(payload.value);
      }
    } catch (error) {
      console.log(error);
      return false;
    }
  }

  async onOffModule(payload) {
    try {
      let setStatus = payload.set;
      if (setStatus) console.log("The module will turn on");
      else console.log("The module will turn off");

      //TODO: Run script to start/stop the z2m service
      //TODO: Run script to turn on/off the zigbee module
    } catch (error) {
      console.log(error);
    }
  }

  async restart() {
    try {
      this.Broker.publish(
        __prefix_topic + "bridge/request/restart",
        null,
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
          } else {
            console.log(`Message published successfully.`);
          }
        }
      );
    } catch (error) {
      console.log(error);
    }
  }

  async removeDevice(ieeeAdd) {
    try {
      let message = { id: ieeeAdd };

      this.Broker.publish(
        __prefix_topic + "bridge/request/device/remove",
        JSON.stringify(message),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
          } else {
            console.log(
              `Device ${ieeeAdd} remove message published successfully.`
            );
          }
        }
      );

      MDM_DATABASE_MODEL.mdmDEVOVModel
        .update(
          {
            verified: false,
            registered: false,
          },
          {
            where: { ieeeAdd: ieeeAdd },
          }
        )
        .then((resp) => {
          if (resp.name != null) CloudDevices.disconnectDevice(resp.name);
        });
    } catch (error) {
      console.log(error);
    }
  }

  async forceRemoveDevice(ieeeAdd) {
    try {
      let message = { id: ieeeAdd, force: true };

      this.Broker.publish(
        __prefix_topic + "bridge/request/device/remove",
        JSON.stringify(message),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
          } else {
            console.log(
              `Device ${ieeeAdd} force remove message published successfully.`
            );
          }
        }
      );
    } catch (error) {
      console.log(error);
    }
  }

  async blockRemoveDevice(ieeeAdd) {
    try {
      let message = { id: ieeeAdd, block: true };

      this.Broker.publish(
        __prefix_topic + "bridge/request/device/remove",
        JSON.stringify(message),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
          } else {
            console.log(
              `Device ${ieeeAdd} block & remove message published successfully.`
            );
          }
        }
      );
    } catch (error) {
      console.log(error);
    }
  }

  async removeUnverifiedDevices() {
    try {
      const devices = await MDM_DATABASE_MODEL.mdmDEVOVModel.findAll({
        where: { isRemoved: false, verified: false },
      });
      for (const item in devices) {
        await this.removeDevice(devices[item].ieeeAdd);
      }
    } catch (error) {
      console.log(error);
    }
  }

  async modifyGroupName(payload) {
    try {
      await MDM_DATABASE_MODEL.mdmDEVOVModel.update(
        {
          group: payload.newName,
        },
        {
          where: { group: payload.oldName },
        }
      );
    } catch (error) {
      console.log(error);
    }
  }
};
