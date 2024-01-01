const zigbeeCloudRpcSchema = {
  id: "/zigbeeCloudRpc",
  type: "object",
  properties: {
    device: { type: "string" },
    data: {
      type: "object",
      properties: {
        id: { type: "integer" },
        method: { type: "string" },
        params: {
          type: ["object", "null"],
          properties: {
            parameter: { type: "string" },
            value: { type: ["string", "number", "boolean"] },
          },
          require: ["parameter", "value"],
        },
      },
      require: ["id", "method", "params"],
    },
  },
  require: ["device", "data"],
};

const MDM_CLOUD_RPC_SCHEMAS = {
  zigbeeCloudRpcSchema,
};

module.exports = { MDM_CLOUD_RPC_SCHEMAS };
