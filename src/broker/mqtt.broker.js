const mqtt = require("mqtt"); // require mqtt
require("dotenv").config();

class Broker {
  constructor() {
    this.connected = false;
    this.client = null;
  }

  async connect(url, options) {
    this.client = mqtt.connect(url, options); // create a client

    return this.client;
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
}

module.exports = new Broker();
