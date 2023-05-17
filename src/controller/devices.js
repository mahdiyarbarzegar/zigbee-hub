const { Sequelize, DataTypes } = require("sequelize");
const { sequelize } = require("../model/base.entity");
const {
  mdmDEVOVModel,
  memDATAHISModel,
  memPROPModel,
} = require("../model/devices.entity");

const queryInterface = sequelize.getQueryInterface();

class DevicesController {
  constructor() {}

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

      const tmp_table = sequelize.define(dbName, tmpObj, {
        freezeTableName: true,
      });

      await sequelize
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

      const propList = exposes.concat(options);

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

      await sequelize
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
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  async updateDevices(payload) {
    try {
      const fdev = await mdmDEVOVModel.findOne();
      if (fdev != null) {
        await mdmDEVOVModel.update(
          {
            status: false,
            isRemoved: true,
          },
          {
            where: { isRemoved: false },
          }
        );
      }

      memDATAHISModel.length = 0;
      memPROPModel.length = 0;

      for (const item in payload) {
        if (payload[item].type != "Coordinator") {
          //console.log(`Device: ${item}`);
          //console.log(payload[item].definition);

          await mdmDEVOVModel.upsert({
            ieeeAdd: payload[item].ieee_address,
            friendlyName: payload[item].friendly_name,
            status: true,
            isRemoved: false,
            model: payload[item].definition.model,
            modelID: payload[item].model_id,
            manufacturer: payload[item].manufacturer,
            vendor: payload[item].definition.vendor,
            powerSource: payload[item].power_source,
            type: payload[item].type,
            description: payload[item].definition.description,
          });

          console.log("Update & Create Data History Tables...");
          this.dataHistoryTableGenerate(
            payload[item].friendly_name,
            payload[item].definition.exposes
          ).then((res) => {
            memDATAHISModel.push(res);
            console.log("Data History Tables are ready to use!");
          });

          console.log("Update & Create Property Tables...");
          this.propertyTableGenerate(
            payload[item].friendly_name,
            payload[item].definition.exposes,
            payload[item].definition.options
          ).then((res) => {
            memPROPModel.push(res);
            console.log("Property Tables are ready to use!");
          });
        }
      }
    } catch (error) {
      console.log(error);
    }
  }
}

module.exports = new DevicesController();
