const zigbeeActiveScenarioSchema = {
  id: "/zigbeeActiveScenario",
  type: "object",
  properties: {
    id: { type: "string" },
    setActive: { type: "boolean" },
  },
  require: ["id", "setActive"],
};

const MDM_ZIGBEE_SCHEMAS = {
  zigbeeActiveScenarioSchema,
};

module.exports = { MDM_ZIGBEE_SCHEMAS };
