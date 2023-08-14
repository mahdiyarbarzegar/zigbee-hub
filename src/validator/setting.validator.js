const zigbeeSettingSchema = {
  id: "/zigbeeSetting",
  type: "object",
  properties: {
    setOn: { type: "boolean" },
    clients: { type: "integer" },
    homePlan: { type: ["string", "null"] },
    saveDataTimeWindow: { type: "boolean" },
    timeWindow: { type: "integer" },
  },
};

const MDM_SETTING_SCHEMAS = {
  zigbeeSettingSchema,
};

module.exports = {
  MDM_SETTING_SCHEMAS,
};
