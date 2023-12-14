const { mdmSettingModel } = require("../model/setting.entity");
const paramValidator = require("validator");
const CloudEvent = require("../cloud/event.cloud");

module.exports = async function (Cloud, Broker) {
  try {
    let fzig = await mdmSettingModel.findOne({
      order: [["createdAt", "DESC"]],
    });

    if (fzig.cloudConnect) {
      const isIpPort = validateByIpPort(fzig.cloudUrl);
      const isUrl = validateByURLParam(fzig.cloudUrl, false);
      const isUrlwithProtocol = this.validateByURLParam(
        payload.cloudUrl,
        true
      );

      if (!isIpPort && !isUrl)
        throw `The Cloud URL ${fzig.cloudUrl} is incorrect.`;

      if (fzig.cloudAcsToken == null) throw `The Cloud Access Token is null`;

      let url = "";

      if (isUrlwithProtocol) {
        url = payload.cloudUrl;
      } else {
        if (isIpPort) url = `mqtt://${payload.cloudUrl}`;
        else url = `https://${payload.cloudUrl}`;
      }

      const options = {
        username: fzig.cloudAcsToken,
        clean: true,
        keepalive: 0,
        connectTimeout: 4000,
      };

      if (Cloud.connected == false) {
        Cloud.connect(url, options).then(() => {
          CloudEvent(Cloud, Broker);
        });
      }
    }
  } catch (error) {
    console.log(error);
  }
};

function validateByIpPort(ipPort) {
  if (
    ipPort.match(
      /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?):(6553[0-5]|655[0-2][0-9]|65[0-4][0-9][0-9]|6[0-4][0-9][0-9][0-9][0-9]|[1-5](\d){4}|[1-9](\d){0,3})$/g
    ) == null
  ) {
    return false;
  } else return true;
}

function validateByURLParam(url, requireProtocol) {
  return paramValidator.isURL(url, { require_protocol: requireProtocol });
}
