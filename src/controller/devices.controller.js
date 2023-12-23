const { Sequelize, DataTypes } = require("sequelize");
const { sequelize } = require("../model/base.entity");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../model/devices.entity");
const networkController = require("./network.controller");
const { mdmSettingModel } = require("../model/setting.entity");

const __prefix_z2m_topic = `${process.env.ZIGBEE_HUB_BROKER_MAIN_TOPIC}/`;
const __prefix_server_topic = `${process.env.ZIGBEE_HUB_BROKER_SERVER_TOPIC}/`;

module.exports = class DevicesController {
  constructor(Broker, NetworkController, CloudDevices) {
    this.Broker = Broker;
    this.NetworkController = NetworkController;
    this.CloudDevices = CloudDevices;
  }

  async recNewTimeWindow(tableNum, timeWindow) {
    let lastRecord = await MDM_DATABASE_MODEL.memDATAHISModel[tableNum].findOne(
      {
        order: [["createdAt", "DESC"]],
      }
    );

    let resp = { record: true, lastRecId: null };

    if (lastRecord == null) return resp;
    if (timeWindow == 0 || timeWindow == null) return resp;

    const nowTime = new Date();
    const lastRecTime = new Date(lastRecord.updatedAt);

    let nowTimeStamp = parseInt(
      (nowTime.getHours() * 60 + nowTime.getMinutes()) / timeWindow
    );

    let lastRecTimeStamp = parseInt(
      (lastRecTime.getHours() * 60 + lastRecTime.getMinutes()) / timeWindow
    );

    if (nowTimeStamp == lastRecTimeStamp) {
      resp.record = false;
      resp.lastRecId = lastRecord.id;

      return resp;
    } else return resp;
  }

  async dataHistoryTableGenerate(friendlyName, exposes) {
    try {
      var tmpObj = {};

      let dbName = friendlyName + "_DataHis";

      tmpObj["id"] = {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        unique: true,
      };

      if (exposes == null) return null;

      for (const item in exposes) {
        if (exposes[item].hasOwnProperty("features")) {
          for (const item_in of exposes[item].features) {
            if (item_in.access != 0 && item_in.access != 2) {
              tmpObj[item_in.property] = {
                type:
                  item_in.type == "numeric"
                    ? DataTypes.FLOAT
                    : DataTypes.BOOLEAN,
                allowNull: true,
              };
            }
          }
        } else {
          if (exposes[item].access != 0 && exposes[item].access != 2) {
            tmpObj[exposes[item].property] = {
              type:
                exposes[item].type == "numeric"
                  ? DataTypes.FLOAT
                  : DataTypes.BOOLEAN,
              allowNull: true,
            };
          }
        }
      }

      const tmp_table = sequelize.define(dbName, tmpObj, {
        freezeTableName: true,
      });

      let resp = await sequelize
        .query(
          `SELECT EXISTS (SELECT name FROM sqlite_master WHERE name='${dbName}')`
        )
        .then((results) => {
          if (Object.values(results[0][0])[0]) {
            console.log(`Table ${dbName} has been already created.`);
          } else {
            tmp_table.sync({ alter: true });
          }

          return tmp_table;
        });
      return resp;
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  async propertyTableGenerate(friendlyName, exposes, options) {
    try {
      var tmpObj_Prop = {},
        tmpObj_Param = {};

      let dbName = friendlyName + "_Prop";

      tmpObj_Prop["id"] = {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        unique: true,
      };

      if (exposes == null) return null;

      const propList = exposes; //.concat(options);

      for (const item of propList) {
        for (const prop in item) {
          if (Array.isArray(item[prop])) {
            for (const item_in of item[prop]) {
              for (const prop_in in item_in) {
                if (!tmpObj_Prop.hasOwnProperty(prop_in)) {
                  if (prop_in == "name") {
                    tmpObj_Prop[prop_in] = {
                      type: DataTypes.STRING,
                      unique: true,
                      allowNull: true,
                    };
                  } else {
                    tmpObj_Prop[prop_in] = {
                      type: DataTypes.STRING,
                      allowNull: true,
                    };
                  }
                }
              }
            }
          } else {
            if (!tmpObj_Prop.hasOwnProperty(prop)) {
              if (prop == "name") {
                tmpObj_Prop[prop] = {
                  type: DataTypes.STRING,
                  unique: true,
                  allowNull: true,
                };
              } else {
                tmpObj_Prop[prop] = {
                  type: DataTypes.STRING,
                  allowNull: true,
                };
              }
            }
          }
        }
      }

      const tmp_table = sequelize.define(dbName, tmpObj_Prop, {
        freezeTableName: true,
      });

      let resp = await sequelize
        .query(
          `SELECT EXISTS (SELECT name FROM sqlite_master WHERE name='${dbName}')`
        )
        .then((results) => {
          if (Object.values(results[0][0])[0]) {
            console.log(`Table ${dbName} has been already created.`);
          } else {
            tmp_table.sync({ alter: true }).then(() => {
              for (const item of propList) {
                tmpObj_Param = {};
                for (const prop in item) {
                  if (Array.isArray(item[prop])) {
                    for (const item_in of item[prop]) {
                      for (const prop_in in item_in) {
                        if (!tmpObj_Param.hasOwnProperty(prop_in))
                          if (typeof item_in[prop_in] != "object")
                            tmpObj_Param[prop_in] = item_in[prop_in];
                      }
                    }
                  } else {
                    if (!tmpObj_Param.hasOwnProperty(prop))
                      if (typeof item[prop] != "object")
                        tmpObj_Param[prop] = item[prop];
                  }
                }
                tmp_table.upsert(tmpObj_Param);
              }
            });
          }

          return tmp_table;
        });

      return resp;
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  async updateDevices(payload) {
    try {
      console.log(`init the overview device table.`);

      await MDM_DATABASE_MODEL.mdmDEVOVModel.update(
        {
          isRemoved: true,
        },
        {
          where: { isRemoved: false },
        }
      );

      MDM_DATABASE_MODEL.memDATAHISModel.length = 0;
      MDM_DATABASE_MODEL.memPROPModel.length = 0;
      MDM_DEVICE_LIST.mdmDEVList.length = 0;

      for (const dev of payload) {
        if (
          dev.type.toLowerCase() == "coordinator" ||
          dev.type.toLowerCase() == "unknown"
        )
          continue;

        console.log(
          `Add device info ${dev.friendly_name} in to overview table.`
        );

        MDM_DATABASE_MODEL.mdmDEVOVModel.upsert({
          ieeeAdd: dev.ieee_address,
          friendlyName: dev.friendly_name,
          supported: dev.hasOwnProperty("supported") ? dev.supported : null,
          isRemoved: false,
          model: dev.hasOwnProperty("definition")
            ? dev.definition == null
              ? null
              : dev.definition.hasOwnProperty("model")
              ? dev.definition.model
              : null
            : null,
          modelID: dev.hasOwnProperty("model_id") ? dev.model_id : null,
          manufacturer: dev.hasOwnProperty("manufacturer")
            ? dev.manufacturer
            : null,
          vendor: dev.hasOwnProperty("definition")
            ? dev.definition == null
              ? null
              : dev.definition.hasOwnProperty("vendor")
              ? dev.definition.vendor
              : null
            : null,
          powerSource: dev.hasOwnProperty("power_source")
            ? dev.power_source
            : null,
          type: dev.hasOwnProperty("type") ? dev.type : null,
          description: dev.hasOwnProperty("definition")
            ? dev.description == null
              ? null
              : dev.definition.hasOwnProperty("description")
              ? dev.definition.description
              : null
            : null,
        });

        MDM_DEVICE_LIST.mdmDEVList.push(dev.friendly_name);

        console.log(
          `Update & Create Data History Table for device ${dev.friendly_name}...`
        );
        if (dev.hasOwnProperty("definition")) {
          this.dataHistoryTableGenerate(
            dev.friendly_name,
            dev.definition == null
              ? null
              : dev.definition.hasOwnProperty("exposes")
              ? dev.definition.exposes
              : null
          ).then((res) => {
            if (res == null)
              console.log(
                "Device Data History information json is corrupted!!!"
              );
            else {
              MDM_DATABASE_MODEL.memDATAHISModel.push(res);
              console.log(
                `Data History Table for device ${dev.friendly_name} is ready to use!`
              );
            }
          });
        }

        console.log(
          `Update & Create Property Table for device ${dev.friendly_name}...`
        );
        if (dev.hasOwnProperty("definition")) {
          this.propertyTableGenerate(
            dev.friendly_name,
            dev.definition == null
              ? null
              : dev.definition.hasOwnProperty("exposes")
              ? dev.definition.exposes
              : null,
            dev.definition == null
              ? null
              : dev.definition.hasOwnProperty("options")
              ? dev.definition.options
              : null
          ).then((res) => {
            if (res == null)
              console.log("Device Property information json is corrupted!!!");
            else {
              MDM_DATABASE_MODEL.memPROPModel.push(res);
              console.log(
                `Property Table for device ${dev.friendly_name} is ready to use!`
              );
            }
          });
        }
      }
    } catch (error) {
      console.log(error);
    }
  }

  async getDataDevice(friendlyName, tableNum, payload) {
    try {
      let fdev = await MDM_DATABASE_MODEL.mdmDEVOVModel.findOne({
        where: { friendlyName: friendlyName },
      });

      let fset = await mdmSettingModel.findOne({
        order: [["createdAt", "DESC"]],
      });

      if (fdev != null && fset != null) {
        if (fdev.verified == true) {
          if (fset.saveDataTimeWindow) {
            const resp = await this.recNewTimeWindow(tableNum, fset.timeWindow);

            if (resp.record) {
              console.log(`new record for ${friendlyName} has been saved.`);

              await MDM_DATABASE_MODEL.memDATAHISModel[tableNum].create(
                payload
              );
            } else {
              console.log(`last record for ${friendlyName} has been updated.`);

              await MDM_DATABASE_MODEL.memDATAHISModel[tableNum].update(
                payload,
                {
                  where: { id: resp.lastRecId },
                }
              );
            }
          } else {
            console.log(`new record for ${friendlyName} has been saved.`);

            await MDM_DATABASE_MODEL.memDATAHISModel[tableNum].create(payload);
          }

          //console.log(payload);

          fdev.status = true;

          await fdev.save();

          if (fdev.registered)
            await this.CloudDevices.sendDeviceTelemetry(
              fdev.ieeeAdd,
              fdev.name
            );
        }
      }
    } catch (error) {
      console.log(error);
    }
  }

  async getAvailability(friendlyName, payload) {
    try {
      let state;
      if (payload.state == "online") state = true;
      else state = false;

      console.log(`Device ${friendlyName} is ${payload.state}.`);

      await MDM_DATABASE_MODEL.mdmDEVOVModel.update(
        {
          status: state,
          isRemoved: false,
        },
        {
          where: { friendlyName: friendlyName },
        }
      );
    } catch (error) {
      console.log(error);
    }
  }

  async joinedDevice(friendlyName, ieeeAdd) {
    try {
      await MDM_DATABASE_MODEL.mdmDEVOVModel
        .upsert({
          ieeeAdd: ieeeAdd,
          friendlyName: friendlyName,
          status: true,
          isRemoved: false,
        })
        .then(([instance, created]) => {
          MDM_DATABASE_MODEL.mdmDEVOVModel
            .findOne({
              where: { ieeeAdd: ieeeAdd },
            })
            .then((resp) => {
              if (resp.model != null) {
                const message = {
                  ieeeAdd: resp.ieeeAdd,
                  model: resp.model,
                };

                this.Broker.publish(
                  __prefix_server_topic + "event/device_joined",
                  JSON.stringify(message),
                  0,
                  false,
                  function (error) {
                    if (error) {
                      console.log(error);
                    } else {
                      console.log(
                        `Device_joined event of device ${resp.model} published successfully in joined device stage.`
                      );
                    }
                  }
                );

                this.NetworkController.permitJoinStatic("false");
              } else console.log(`Device ${ieeeAdd} joined.`);
            });
        });
    } catch (error) {
      console.log(error);
    }
  }

  async announcedDevice(friendlyName, ieeeAdd) {
    try {
      await MDM_DATABASE_MODEL.mdmDEVOVModel
        .upsert({
          ieeeAdd: ieeeAdd,
          friendlyName: friendlyName,
          status: true,
          isRemoved: false,
        })
        .then(([instance, created]) => {
          MDM_DATABASE_MODEL.mdmDEVOVModel
            .findOne({
              where: { ieeeAdd: ieeeAdd },
            })
            .then((resp) => {
              if (resp.model != null) {
                const message = {
                  ieeeAdd: resp.ieeeAdd,
                  model: resp.model,
                };

                this.Broker.publish(
                  __prefix_server_topic + "event/device_joined",
                  JSON.stringify(message),
                  0,
                  false,
                  function (error) {
                    if (error) {
                      console.log(error);
                    } else {
                      console.log(
                        `Device_joined event of device ${resp.model} published successfully in announce device stage.`
                      );
                    }
                  }
                );

                this.NetworkController.permitJoinStatic("false");
              } else console.log(`Device ${ieeeAdd} joined.`);
            });
        });
    } catch (error) {
      console.log(error);
    }
  }

  async interviewedDevice(data) {
    try {
      if (data.status == "successful") {
        await MDM_DATABASE_MODEL.mdmDEVOVModel.upsert({
          ieeeAdd: data.ieee_address,
          friendlyName: data.friendly_name,
          model: data.definition.model,
          status: true,
          isRemoved: false,
        });

        const message = {
          ieeeAdd: data.ieee_address,
          model: data.definition.model,
        };

        this.Broker.publish(
          __prefix_server_topic + "event/device_joined",
          JSON.stringify(message),
          0,
          false,
          function (error) {
            if (error) {
              console.log(error);
            } else {
              console.log(
                `Device_joined event of device ${data.definition.model} published successfully.`
              );
            }
          }
        );

        this.NetworkController.permitJoinStatic("false");

        console.log(`Device ${data.ieee_address} intreviewed successfully.`);
      } else if (data.status == "failed") {
        await MDM_DATABASE_MODEL.mdmDEVOVModel.upsert({
          ieeeAdd: data.ieee_address,
          friendlyName: data.friendly_name,
          status: false,
          isRemoved: true,
        });
      }
    } catch (error) {
      console.log(error);
    }
  }

  async leaveDevice(ieeeAdd, friendlyName) {
    try {
      console.log(`Device ${ieeeAdd} leaved the network.`);
      await MDM_DATABASE_MODEL.mdmDEVOVModel.update(
        {
          status: false,
          isRemoved: true,
        },
        {
          where: { ieeeAdd: ieeeAdd },
        }
      );

      let fdev = await MDM_DATABASE_MODEL.mdmDEVOVModel.findOne({
        where: { ieeeAdd: ieeeAdd },
      });

      if (fdev != null) await this.CloudDevices.disconnectDevice(fdev.name);
    } catch (error) {
      console.log(error);
    }
  }

  async removedDevice(payload) {
    try {
      let status = payload.status;

      if (status == "ok") {
        let friendlyName = payload.data.id;
        await MDM_DATABASE_MODEL.mdmDEVOVModel.update(
          {
            status: false,
            verified: false,
            isRemoved: true,
          },
          {
            where: { friendlyName: friendlyName },
          }
        );

        await this.CloudDevices.disconnectDevice(payload.name);
      } else {
        console.log(payload.error);
      }
    } catch (error) {
      console.log(error);
    }
  }

  async verifyDevice(friendlyName) {
    try {
      let fdev = await MDM_DATABASE_MODEL.mdmDEVOVModel.update(
        {
          verified: true,
        },
        {
          where: { friendlyName: friendlyName },
        }
      );

      if (fdev != null) {
        console.log(`Device ${friendlyName} has been successfully verified.`);
      }

      await this.NetworkController.removeUnverifiedDevices();
    } catch (error) {
      console.log(error);
    }
  }

  async registerDevice(friendlyName, payload) {
    try {
      let fdev = await MDM_DATABASE_MODEL.mdmDEVOVModel.update(
        {
          registered: true,
          name: payload.name,
          group: payload.group,
        },
        {
          where: { friendlyName: friendlyName },
        }
      );

      if (fdev != null) {
        console.log(
          `Device ${friendlyName} has been successfully registred by name: ${payload.name}, group: ${payload.group}.`
        );

        await this.CloudDevices.connectDevice(payload.name);
        await this.CloudDevices.sendDeviceAttributes(friendlyName);
      }
    } catch (error) {
      console.log(error);
    }
  }

  async setCommandDevice(friendlyName, payload) {
    try {
      console.log(__prefix_z2m_topic + friendlyName + "/set");

      let fdev = await MDM_DATABASE_MODEL.mdmDEVOVModel.findOne({
        where: { friendlyName: friendlyName },
      });

      if (fdev.verified == true) {
        this.Broker.publish(
          __prefix_z2m_topic + friendlyName + "/set",
          JSON.stringify(payload),
          0,
          false,
          function (error) {
            if (error) {
              console.log(error);
            } else {
              console.log(
                `Command ${JSON.stringify(payload)} published successfully.`
              );
            }
          }
        );
      }
    } catch (error) {
      console.log(error);
    }
  }

  async permitJoinResp(payload) {
    try {
      const message = { status: false };

      if (payload.status == "ok") {
        message.status = payload.data.value;
      } else {
        message.status = false;
      }

      await this.Broker.publish(
        __prefix_server_topic + "event/permit_join",
        JSON.stringify(message),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
          } else {
            console.log(
              `Permit_join event with status ${message.status} published successfully.`
            );
          }
        }
      );
    } catch (error) {
      console.log(error);
    }
  }
};
