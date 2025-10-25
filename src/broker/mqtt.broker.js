require("dotenv").config();
const mqtt = require("mqtt");

module.exports = class Broker {
  constructor() {
    this.client = null;
    this.connected = false;
  }

  async connect(url, options) {
    this.client = mqtt.connect(url, options); // create a client
  }

  async subscribe(topic, qos) {
    this.client.subscribe(topic, { qos: qos }, function (error, granted) {
      if (error) {
        console.log(error);
      } else {
        if (granted.length > 0) {
          if (granted[0].hasOwnProperty("topic"))
            console.log(`${granted[0].topic} was subscribed`);
        }
      }
    });
  }

  async publish(topic, message, qos, retain, callback) {
    this.client.publish(topic, message, { qos: qos, retain: retain }, callback);
  }
};
