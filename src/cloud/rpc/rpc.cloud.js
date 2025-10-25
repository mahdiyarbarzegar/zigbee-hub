const Validator = require("jsonschema").Validator;
const v = new Validator();

const { MDM_CLOUD_RPC_SCHEMAS } = require("../validator/rpc.validator.cloud");
const __prefix_server_topic = `${process.env.ZIGBEE_HUB_BROKER_SERVER_TOPIC}/`;

class CloudRpc {
  constructor() {}

  validateBySchema(json, schema) {
    let resp = v.validate(json, schema);
    return { val: resp.valid, err: resp.errors };
  }

  async insertRpcCommand(Queue, payload) {
    try {
      let tmp = this.validateBySchema(
        payload,
        MDM_CLOUD_RPC_SCHEMAS.zigbeeCloudRpcSchema
      );
      if (!tmp.val) throw tmp;

      console.log(payload);

      Queue.enqueue(payload);

      console.log("A new RPC command has been added to the queue");
    } catch (error) {
      console.log(error);
    }
  }

  async ackRpcCommand(Cloud, payload) {
    try {
      await Cloud.publish(
        __prefix_server_topic + "rpc",
        JSON.stringify(payload),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
          } else {
            console.log(`Cloud RPC Ack ${payload} published successfully.`);
          }
        }
      );
    } catch (error) {
      console.log(error);
    }
  }

  async sendRpcCommandResponse(Cloud, payload) {
    try {
      await Cloud.publish(
        __prefix_server_topic + "rpc",
        JSON.stringify(payload),
        0,
        false,
        function (error) {
          if (error) {
            console.log(error);
          } else {
            console.log(`Cloud RPC Ack ${payload} published successfully.`);
          }
        }
      );
    } catch (error) {
      console.log(error);
    }
  }
}

module.exports = new CloudRpc();
