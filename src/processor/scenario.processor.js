const { Sequelize, DataTypes } = require("sequelize");
const { sequelize } = require("../model/base.entity");
const Broker = require("../broker/mqtt.broker");
const networkController = require("../controller/network.controller");
const deviceController = require("../controller/devices.controller");
const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../model/devices.entity");
const {
  mdmSmartScenario,
  mdmIfPartScenario,
  mdmThenPartScenario,
} = require("../model/smart.entity");
const { SCENARION_CONSTANT } = require("../utils/scenario.utils");

const __prefix_z2m_topic = `${process.env.BROKER_MAIN_TOPIC}/`;

module.exports = async function (scenario_smph, deviceList_smph) {
  try {
    const taskTimer = setInterval(
      function () {
        scenario_smph.acquire().then(() => {
          deviceList_smph.acquire().then(() => {
            smartScenario_Task().then(() => {
              deviceList_smph.release();
            });
          });
        });
      },
      100,
      scenario_smph,
      deviceList_smph
    );
    const taskTrigger = setInterval(
      function () {
        scenario_smph.release();
      },
      10000,
      scenario_smph
    );
  } catch (error) {
    console.log(error);
  }
};

async function smartScenario_Task() {
  console.log("////////////**** smart scenario ****////////////");

  let nowDate = new Date();

  let scenario_list = await mdmSmartScenario.findAll({
    include: [
      {
        model: mdmIfPartScenario,
        as: "ifScenario",
        order: [["createdAt", "DESC"]],
      },
      {
        model: mdmThenPartScenario,
        as: "thenScenario",
        order: [["createdAt", "DESC"]],
      },
    ],
  });

  for (const senario of scenario_list) {
    if (senario.isExpired) continue;

    if (senario.hasExpiration) {
      let expireDate = new Date(senario.expireAt);

      if (nowDate > expireDate) {
        await mdmSmartScenario.update(
          { isExpired: true },
          { where: { id: senario.id } }
        );

        continue;
      }
    }

    let ifCondition = true;
    for (const ifPart of senario.ifScenario) {
      let sensorStatus = true;
      let conditionStatus = false;

      if (ifPart.type == SCENARION_CONSTANT.CSTR_TYPE.SENSOR) {
        for (item in MDM_DATABASE_MODEL.memDATAHISModel) {
          fdev = await MDM_DATABASE_MODEL.mdmDEVOVModel.findOne({
            where: { ieeeAdd: ifPart.ieeeAdd },
          });

          if (fdev == null || fdev.status != true) {
            sensorStatus = false;
            break;
          }

          if (
            MDM_DATABASE_MODEL.memDATAHISModel[item].name ==
            ifPart.ieeeAdd + "_DataHis"
          ) {
            let fvalue = await MDM_DATABASE_MODEL.memDATAHISModel[item].findOne(
              { order: [["createdAt", "DESC"]] }
            );

            if (fvalue == null) {
              sensorStatus = false;
              break;
            }

            if (ifPart.propertyType == "numeric") {
              // Analyse condition status base on operator
              if (
                ifPart.propertyOperator ==
                SCENARION_CONSTANT.CSTR_PROPERTY_OPERATOR.EQ
              ) {
                if (ifPart.numValue == fvalue[ifPart.property])
                  conditionStatus = true;
                else conditionStatus = false;
              } else if (
                ifPart.propertyOperator ==
                SCENARION_CONSTANT.CSTR_PROPERTY_OPERATOR.GT
              ) {
                if (ifPart.numValue > fvalue[ifPart.property])
                  conditionStatus = true;
                else conditionStatus = false;
              } else if (
                ifPart.propertyOperator ==
                SCENARION_CONSTANT.CSTR_PROPERTY_OPERATOR.LT
              ) {
                if (ifPart.numValue < fvalue[ifPart.property])
                  conditionStatus = true;
                else conditionStatus = false;
              } else if (
                ifPart.propertyOperator ==
                SCENARION_CONSTANT.CSTR_PROPERTY_OPERATOR.NE
              ) {
                if (ifPart.numValue != fvalue[ifPart.property])
                  conditionStatus = true;
                else conditionStatus = false;
              }
            } else if (ifPart.propertyType == "binary") {
              if (ifPart.binValue == fvalue[ifPart.property])
                conditionStatus = true;
              else conditionStatus = false;
            }

            break;
          }
        }
      } else if (ifPart.type == SCENARION_CONSTANT.CSTR_TYPE.TIME) {
        if (ifPart.timeType == SCENARION_CONSTANT.CSTR_TIME_TYPE.DAILY) {
          if (
            ifPart.timeStart <= nowDate.getHours() &&
            ifPart.timeEnd > nowDate.getHours()
          )
            conditionStatus = true;
          else conditionStatus = false;
        } else if (
          ifPart.timeType == SCENARION_CONSTANT.CSTR_TIME_TYPE.WEEKLY
        ) {
          if (
            ifPart.timeStart <= nowDate.getDay() &&
            ifPart.timeEnd >= nowDate.getDay()
          )
            conditionStatus = true;
          else conditionStatus = false;
        }
      }

      // Composite condition logic
      if (ifPart.logic == SCENARION_CONSTANT.CSTR_LOGIC.AND)
        ifCondition &= conditionStatus;
      else if (ifPart.logic == SCENARION_CONSTANT.CSTR_LOGIC.OR)
        ifCondition |= conditionStatus;
      else ifCondition &= conditionStatus;

      if (sensorStatus == false) {
        ifCondition = false;
        break;
      }
    }

    if (ifCondition) {
      for (const thenPart of senario.thenScenario) {
        let sendCommand = true;
        for (item in MDM_DATABASE_MODEL.memDATAHISModel) {
          if (
            MDM_DATABASE_MODEL.memDATAHISModel[item].name ==
            thenPart.ieeeAdd + "_DataHis"
          ) {
            let fvalue = await MDM_DATABASE_MODEL.memDATAHISModel[item].findOne(
              { order: [["createdAt", "DESC"]] }
            );

            if (fvalue == null) sendCommand = true;

            console.log(fvalue[thenPart.property]);

            if (thenPart.propertyType == "numeric") {
              if (fvalue[thenPart.property] != thenPart.numValue)
                sendCommand = true;
              else sendCommand = false;
            } else if (thenPart.propertyType == "binary") {
              if (fvalue[thenPart.property] != thenPart.binValue)
                sendCommand = true;
              else sendCommand = false;
            }

            break;
          }
        }

        if (sendCommand) {
          let payload;
          if (thenPart.propertyType == "numeric")
            payload = { [thenPart.property]: thenPart.numValue };
          else if (thenPart.propertyType == "binary")
            payload = { [thenPart.property]: thenPart.binValue };

          deviceController.setCommandDevice(thenPart.ieeeAdd, payload);
        }
      }
    }
  }
}
