const { Sequelize, DataTypes } = require("sequelize");
const util = require("util");
const exec = util.promisify(require("child_process").exec);

const { sequelize } = require("../model/base.entity");

const { mdmSettingModel } = require("../model/setting.entity");
const { mdmNETModel } = require("../model/network.entity");
const { RESET_FACTORY_SIGNAL } = require("../utils/setting.utils");
let GPIO_LED = false;

module.exports = async function () {
  try {
    const taskTimer = setInterval(function () {
      gpioController_Task();
    }, 500);
  } catch (error) {
    console.log(error);
  }
};

async function gpioController_Task() {
  const fset = await mdmSettingModel.findOne({
    order: [["updatedAt", "DESC"]],
  });
  if (fset == null) return false;

  const fnet = await mdmNETModel.findOne({
    order: [["updatedAt", "DESC"]],
  });
  if (fnet == null) return false;

  if (fset.isOn && RESET_FACTORY_SIGNAL == false) {
    if (fnet.permit_join) {
      GPIO_LED = !GPIO_LED;

      // toggle the led
      script = `echo ${GPIO_LED ? 0 : 1} > ${
        process.env.ZIGBEE_HUB_HARDWARE_GPIO_LED
      }`;
      resp = await runShellCmd(script);
      if (resp.err == null) console.log(`LED GPIO is ${GPIO_LED}`);
      else console.log(resp);
    } else {
      if (GPIO_LED == false) {
        // turn on the led
        script = `echo 0 > ${process.env.ZIGBEE_HUB_HARDWARE_GPIO_LED}`;
        resp = await runShellCmd(script);
        if (resp.err == null) console.log(`LED GPIO is true`);
        else console.log(resp);
      }
      GPIO_LED = true;
    }
  } else {
    if (GPIO_LED == true) {
      // turn off the led
      script = `echo 1 > ${process.env.ZIGBEE_HUB_HARDWARE_GPIO_LED}`;
      resp = await runShellCmd(script);
      if (resp.err == null) console.log(`LED GPIO is false`);
      else console.log(resp);
    }
    GPIO_LED = false;
  }
}

async function runShellCmd(cmd) {
  let res = { stdout: null, stderr: null, err: null };
  try {
    const { stdout, stderr } = await exec(cmd);

    res.stdout = stdout;
    res.stderr = stderr;
    return res;
  } catch (err) {
    res.err = err;
    return res;
  }
}
