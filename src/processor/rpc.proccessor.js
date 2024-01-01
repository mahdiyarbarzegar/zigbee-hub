const {
  MDM_DATABASE_MODEL,
  MDM_DEVICE_LIST,
} = require("../model/devices.entity");

const CloudRpc = require("../cloud/rpc/rpc.cloud");

module.exports = async function (Cloud, DevicesController, Queue) {
  try {
    setInterval(
      function (Cloud, DevicesController, Queue) {
        rpcHandler_Task(Cloud, DevicesController, Queue);
      },
      500,
      Cloud,
      DevicesController,
      Queue
    );
  } catch (error) {
    console.log(error);
  }
};

async function rpcHandler_Task(Cloud, DevicesController, Queue) {
  try {
    if (Queue.isEmpty()) return null;

    const rpc = Queue.dequeue();

    // validate device name
    fdev = await MDM_DATABASE_MODEL.mdmDEVOVModel.findOne({
      where: { name: rpc.device, registered: true },
    });
    if (fdev == null) throw "RPC Command: Device specified is not valid.";

    switch (rpc.data.method) {
      case "setValue": {
        // validate device parameter
        var param_index = MDM_DATABASE_MODEL.memPROPModel.findIndex((param) => {
          return param.name == fdev.ieeeAdd + "_Prop";
        });

        if (param_index == -1)
          throw "RPC Command: Device Properties not found.";

        let fvalue = await MDM_DATABASE_MODEL.memPROPModel[param_index].findOne(
          { where: { name: rpc.data.params.parameter } }
        );

        if (fvalue == null)
          throw "RPC Command: Device parameter specified is not valid.";

        // validate device parameter value
        switch (fvalue.type) {
          case "binary": {
            if (
              rpc.data.params.value != fvalue.value_on &&
              rpc.data.params.value != fvalue.value_off
            )
              throw "RPC Command: Device value specified is not valid.";
            break;
          }
          case "numeric": {
            if (fvalue.value_min != null && fvalue.value_max != null)
              if (
                rpc.data.params.value < fvalue.value_min &&
                rpc.data.params.value > fvalue.value_max
              )
                throw "RPC Command: Device value specified is range.";
            break;
          }
          default:
            throw "RPC Command: Device parameter specified is not supported.";
        }

        console.log("RPC Command: The received RPC command is valid.");

        let payload = { [rpc.data.params.parameter]: rpc.data.params.value };

        await DevicesController.setCommandDevice(fdev.friendlyName, payload);

        let payload_ack = {
          device: rpc.device,
          id: rpc.data.id,
          data: { success: true },
        };

        await CloudRpc.ackRpcCommand(Cloud, payload_ack);

        console.log(payload_ack);

        break;
      }
      case "getValue": {
        // validate device parameter
        var param_index = MDM_DATABASE_MODEL.memDATAHISModel.findIndex(
          (param) => {
            return param.name == fdev.ieeeAdd + "_DataHis";
          }
        );

        if (param_index == -1)
          throw "RPC Command: Device data history not found.";

        let fvalue = await MDM_DATABASE_MODEL.memDATAHISModel[param_index]
          .findOne({ order: [["updatedAt", "DESC"]] })
          .then((resp) => {
            return resp.toJSON();
          });

        let payload_resp = {
          id: rpc.data.id,
          device: rpc.device,
          data: {
            method: "getValue",
            value: fvalue.state == "ON" ? true : false,
          },
        };

        await CloudRpc.sendRpcCommandResponse(Cloud, payload_resp);

        console.log("RPC Command: Response command send to the cloud.");
        console.log(payload_resp);

        break;
      }
      default:
        throw "RPC Command: method specified is not supported.";
    }
  } catch (error) {
    console.log(error);
  }
}
