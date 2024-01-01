require("dotenv").config();
const mqtt = require("mqtt");

module.exports = class Cloud {
  constructor() {
    this.connected = false;
    this.client = null;
  }

  async connect(url, options) {
    try {
      if (this.client != null) this.client.end();
      this.client = mqtt.connect(url, options); // create a client
      this.connected = true;

      // Optionally, set a ping interval to keep the connection alive
      this.client.pingreq = setInterval(() => {
        if (this.connected) {
          console.log('Ping request published to the cloud.')
          this.client.publish("ping", "ping"); // Publish a ping message
        }
      }, 60000);
    } catch (error) {
      console.log(error);
      return null;
    }
  }

  async disconnect() {
    try {
      this.client.end();
      this.connected = false;
      clearInterval(this.client.pingreq);
    } catch (error) {
      console.log();
      return null;
    }
  }

  async subscribe(topic, qos) {
    try {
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
    } catch (error) {
      console.log(error);
    }
  }

  async publish(topic, message, qos, retain, callback) {
    try {
      if (this.connected)
        this.client.publish(
          topic,
          message,
          { qos: qos, retain: retain },
          callback
        );
    } catch (error) {
      console.log(error);
    }
  }
};
