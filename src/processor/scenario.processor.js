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
        separate: true,
        order: [["createdAt", "ASC"]],
      },
      {
        model: mdmThenPartScenario,
        as: "thenScenario",
      },
    ],
  });

  for (const senario of scenario_list) {
    //console.log(senario.toJSON());

    if (senario.expireAt != null) {
      let expireDate = new Date(senario.expireAt);

      if (nowDate > expireDate) {
        await mdmSmartScenario.update(
          { isExpired: true, active: false },
          { where: { id: senario.id } }
        );

        continue;
      }
    }

    if (senario.isExpired) continue;
    if (senario.active == false) continue;

    let conditionStatus = [];
    let sensorStatus = true;
    for (const ifPart of senario.ifScenario) {
      conditionStatus.push(false);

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
              { order: [["updatedAt", "DESC"]] }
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
                  conditionStatus[conditionStatus.length - 1] = true;
                else conditionStatus[conditionStatus.length - 1] = false;
              } else if (
                ifPart.propertyOperator ==
                SCENARION_CONSTANT.CSTR_PROPERTY_OPERATOR.GT
              ) {
                if (ifPart.numValue > fvalue[ifPart.property])
                  conditionStatus[conditionStatus.length - 1] = true;
                else conditionStatus[conditionStatus.length - 1] = false;
              } else if (
                ifPart.propertyOperator ==
                SCENARION_CONSTANT.CSTR_PROPERTY_OPERATOR.LT
              ) {
                if (ifPart.numValue < fvalue[ifPart.property])
                  conditionStatus[conditionStatus.length - 1] = true;
                else conditionStatus[conditionStatus.length - 1] = false;
              } else if (
                ifPart.propertyOperator ==
                SCENARION_CONSTANT.CSTR_PROPERTY_OPERATOR.NE
              ) {
                if (ifPart.numValue != fvalue[ifPart.property])
                  conditionStatus[conditionStatus.length - 1] = true;
                else conditionStatus[conditionStatus.length - 1] = false;
              }
            } else if (ifPart.propertyType == "binary") {
              if (ifPart.binValue == fvalue[ifPart.property])
                conditionStatus[conditionStatus.length - 1] = true;
              else conditionStatus[conditionStatus.length - 1] = false;
            }

            break;
          }
        }
      } else if (ifPart.type == SCENARION_CONSTANT.CSTR_TYPE.TIME) {
        if (ifPart.timeType == SCENARION_CONSTANT.CSTR_TIME_TYPE.DAILY) {
          const timeStart = new Date();
          const timeEnd = new Date();
          timeStart.setHours(ifPart.timeStart.split(":")[0]);
          timeStart.setMinutes(ifPart.timeStart.split(":")[1]);
          timeEnd.setHours(ifPart.timeEnd.split(":")[0]);
          timeEnd.setMinutes(ifPart.timeEnd.split(":")[1]);
          if (timeStart <= nowDate && timeEnd > nowDate)
            conditionStatus[conditionStatus.length - 1] = true;
          else conditionStatus[conditionStatus.length - 1] = false;
        } else if (
          ifPart.timeType == SCENARION_CONSTANT.CSTR_TIME_TYPE.WEEKLY
        ) {
          // local date day: 0 to 6 equal to saturday to friday
          let dayStart = Number(ifPart.timeStart) - 1;
          if (dayStart == -1) dayStart = 6;
          let dayEnd = Number(ifPart.timeEnd) - 1;
          if (dayEnd == -1) dayEnd = 6;
          // javascript date day: 0 to 6 equal to sunday to saturday
          if (dayStart <= nowDate.getDay() || dayEnd >= nowDate.getDay())
            conditionStatus[conditionStatus.length - 1] = true;
          else conditionStatus[conditionStatus.length - 1] = false;
        }
      }
    }

    // Composite condition logic
    let ifCondition = conditionStatus[0];
    for (let i = 1; i < conditionStatus.length; i++) {
      ifCondition =
        senario.ifScenario[i].logic == SCENARION_CONSTANT.CSTR_LOGIC.AND
          ? ifCondition & conditionStatus[i]
          : senario.ifScenario[i].logic == SCENARION_CONSTANT.CSTR_LOGIC.OR
          ? ifCondition | conditionStatus[i]
          : true;
    }

    if (sensorStatus == false) ifCondition = false;

    if (ifCondition) {
      for (const thenPart of senario.thenScenario) {
        let sendCommand = true;
        for (item in MDM_DATABASE_MODEL.memDATAHISModel) {
          if (
            MDM_DATABASE_MODEL.memDATAHISModel[item].name ==
            thenPart.ieeeAdd + "_DataHis"
          ) {
            let fvalue = await MDM_DATABASE_MODEL.memDATAHISModel[item].findOne(
              { order: [["updatedAt", "DESC"]] }
            );

            if (fvalue == null) sendCommand = true;
            else {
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
