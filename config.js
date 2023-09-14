const { sequelize } = require("./src/model/base.entity");
const { MDM_DATABASE_MODEL, MDM_DEVICE_LIST } = require("./src/model/devices.entity");
const { mdmNETModel } = require("./src/model/network.entity");
const { mdmSettingModel } = require("./src/model/setting.entity");
const {
  mdmSmartScenario,
  mdmIfPartScenario,
  mdmThenPartScenario,
} = require("./src/model/smart.entity");

require("dotenv").config();

(async () => {
  await sequelize.sync();

  await mdmSettingModel.upsert({});
})();
