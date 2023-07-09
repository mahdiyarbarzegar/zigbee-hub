const { sequelize } = require("./src/model/base.entity");
const { mdmDEVOVModel } = require("./src/model/devices.entity");
const { mdmNETModel } = require("./src/model/network.entity");
const {
  mdmSmartScenario,
  mdmIfPartScenario,
  mdmThenPartScenario,
} = require("./src/model/smart.entity");

require("dotenv").config();

(async () => {
  await sequelize.sync();

  // await mdmDEVOVModel
  //   .upsert({
  //     ieeeAdd: null,
  //     friendlyName: null,
  //     status: false,
  //     isRemoved: false,
  //     model: null,
  //     modelID: null,
  //     manufacturer: null,
  //     vendor: null,
  //     powerSource: null,
  //     type: null,
  //     description: null,
  //   })
  //   .catch((error) => {
  //     console.log(error);
  //   });
})();
