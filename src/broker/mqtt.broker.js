const mqtt = require("mqtt"); // require mqtt
require("dotenv").config();

class Broker {
  constructor() {
    this.connected = false;
    this.client = null;
  }

  async connect(host, port) {
    this.client = mqtt.connect([{ host: host, port: port }]); // create a client

    return this.client;
  }

  async subscribe(topic, qos) {
    this.client.subscribe(topic, { qos: qos }, function (error, granted) {
      if (error) {
        console.log(error);
      } else {
        console.log(`${granted[0].topic} was subscribed`);
      }
    });
  }

  async publish(topic, message, qos, retain, callback) {
    // Send a test message with QoS of 0 to the testtopic
    this.client.publish(topic, message, { qos: qos, retain: retain }, callback);
  }
}

module.exports = new Broker();
