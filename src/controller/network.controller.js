require("dotenv").config();
const { Sequelize, DataTypes } = require("sequelize");
const { sequelize } = require("../model/base.entity");
const Broker = require("../broker/mqtt.broker");
const { mdmNETModel } = require("../model/network.entity");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../model/devices.entity");

const __prefix_topic = `${process.env.BROKER_MAIN_TOPIC}/`;

class NetworkController {
  constructor() {}

  async networkInfoUpdate(payload) {
    console.log("Network Info Received.");
    //console.log(payload);

    mdmNETModel.upsert({
      version: payload.version,
      commit: payload.commit,
      coordinator_ieeeAdd: payload.coordinator.ieee_address,
      coordinator_type: payload.coordinator.type,
      network_channel: payload.network.channel,
      network_panId: payload.network.pan_id,
      log_level: payload.log_level,
      permit_join: payload.permit_join,
      permit_join_timeout: payload.permit_join_timeout,
      restart_required: payload.restart_required,
    });

    if(payload.restart_required){
        this.restart();
    }
  }

  async permitJoinConfig(status) {
    let message;

    if (status == true) message = { value: true };
    else message = { value: false };

    Broker.publish(
      __prefix_topic + "bridge/request/permit_join",
      JSON.stringify(message),
      0,
      false,
      function (error) {
        if (error) {
          console.log(error);
        } else {
          console.log(`Message ${message} published successfully.`);
        }
      }
    );
  }

  async permitJoinByFriendlyName(status, friendlyName) {
    let message;

    if (status == true) message = { value: true, device: friendlyName };
    else message = { value: false, device: friendlyName };

    Broker.publish(
      __prefix_topic + "bridge/request/permit_join",
      JSON.stringify(message),
      0,
      false,
      function (error) {
        if (error) {
          console.log(error);
        } else {
          console.log(`Message ${message} published successfully.`);
        }
      }
    );
  }

  async permitJoinByTimeout(status, timeout) {
    let message;

    if (status == true) message = { value: true, time: timeout };
    else message = { value: false, time: timeout };

    Broker.publish(
      __prefix_topic + "bridge/request/permit_join",
      JSON.stringify(message),
      0,
      false,
      function (error) {
        if (error) {
          console.log(error);
        } else {
          console.log(`Message ${message} published successfully.`);
        }
      }
    );
  }

  async restart() {
    Broker.publish(
      __prefix_topic + "bridge/request/restart",
      {},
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
  }

  async removeDevice(ieeeAdd) {
    let message = { id: ieeeAdd };

    Broker.publish(
      __prefix_topic + "bridge/request/device/remove",
      JSON.stringify(message),
      0,
      false,
      function (error) {
        if (error) {
          console.log(error);
        } else {
          console.log(`Message ${message} published successfully.`);
        }
      }
    );
  }
}

module.exports = new NetworkController();
