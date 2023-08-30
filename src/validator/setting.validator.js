const { SETTING_CONST } = require("../utils/setting.utils");

const zigbeeSettingSchema = {
  id: "/zigbeeSetting",
  type: "object",
  properties: {
    setOn: { type: "boolean" },
    homePlan: { type: ["string", "null"] },
    saveDataTimeWindow: { type: "boolean" },
    timeWindow: {
      type: ["integer", "null"],
      minimum: SETTING_CONST.SAVE_DATA_TIME_WINDOW.minimum,
      maximum: SETTING_CONST.SAVE_DATA_TIME_WINDOW.maximum,
    },
    cloudConnect: { type: "boolean" },
    cloudUrl: { type: ["string", "null"] },
    cloudAcsToken: { type: ["string", "null"] },
  },
  require: [
    "setOn",
    "homePlan",
    "saveDataTimeWindow",
    "timeWindow",
    "cloudConnect",
    "cloudUrl",
    "cloudAcsToken",
  ],
};

const MDM_SETTING_SCHEMAS = {
  zigbeeSettingSchema,
};

module.exports = {
  MDM_SETTING_SCHEMAS,
};
