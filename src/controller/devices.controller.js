const { Sequelize, DataTypes } = require("sequelize");
const { sequelize } = require("../model/base.entity");
const Broker = require("../broker/mqtt.broker");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../model/devices.entity");
const networkController = require("./network.controller");
const { mdmSettingModel } = require("../model/setting.entity");

const __prefix_z2m_topic = `${process.env.BROKER_MAIN_TOPIC}/`;
const __prefix_server_topic = `${process.env.BROKER_SERVER_TOPIC}/`;

class DevicesController {
  constructor() {}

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

      for (const item in payload) {
        if (payload[item].type != "Coordinator") {
          console.log(
            `Add device info ${payload[item].friendly_name} in to overview table.`
          );
          MDM_DATABASE_MODEL.mdmDEVOVModel.upsert({
            ieeeAdd: payload[item].ieee_address,
            friendlyName: payload[item].friendly_name,
            supported: payload[item].hasOwnProperty("supported")
              ? payload[item].supported
              : null,
            isRemoved: false,
            model: payload[item].hasOwnProperty("definition")
              ? payload[item].definition.hasOwnProperty("model")
                ? payload[item].definition.model
                : null
              : null,
            modelID: payload[item].hasOwnProperty("model_id")
              ? payload[item].model_id
              : null,
            manufacturer: payload[item].hasOwnProperty("manufacturer")
              ? payload[item].manufacturer
              : null,
            vendor: payload[item].hasOwnProperty("definition")
              ? payload[item].definition.hasOwnProperty("vendor")
                ? payload[item].definition.vendor
                : null
              : null,
            powerSource: payload[item].hasOwnProperty("power_source")
              ? payload[item].power_source
              : null,
            type: payload[item].hasOwnProperty("type")
              ? payload[item].type
              : null,
            description: payload[item].hasOwnProperty("definition")
              ? payload[item].definition.hasOwnProperty("description")
                ? payload[item].definition.description
                : null
              : null,
          });

          MDM_DEVICE_LIST.mdmDEVList.push(payload[item].friendly_name);

          console.log(
            `Update & Create Data History Table for device ${payload[item].friendly_name}...`
          );
          if (payload[item].hasOwnProperty("definition")) {
            this.dataHistoryTableGenerate(
              payload[item].friendly_name,
              payload[item].definition.exposes
            ).then((res) => {
              MDM_DATABASE_MODEL.memDATAHISModel.push(res);
              console.log(
                `Data History Table for device ${payload[item].friendly_name} is ready to use!`
              );
            });
          }

          console.log(
            `Update & Create Property Table for device ${payload[item].friendly_name}...`
          );
          if (payload[item].hasOwnProperty("definition")) {
            this.propertyTableGenerate(
              payload[item].friendly_name,
              payload[item].definition.exposes,
              payload[item].definition.options
            ).then((res) => {
              MDM_DATABASE_MODEL.memPROPModel.push(res);
              console.log(
                `Property Table for device ${payload[item].friendly_name} is ready to use!`
              );
            });
          }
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

                Broker.publish(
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

                networkController.permitJoinStatic("false");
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

                Broker.publish(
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

                networkController.permitJoinStatic("false");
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

        Broker.publish(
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

        networkController.permitJoinStatic("false");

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

      await networkController.removeUnverifiedDevices();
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
        Broker.publish(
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

      await Broker.publish(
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
}

module.exports = new DevicesController();
