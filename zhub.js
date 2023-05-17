const mqtt = require("mqtt"); // require mqtt
require("dotenv").config();

const client = mqtt.connect([
  { host: process.env.HOST, port: process.env.PORT },
]); // create a client

client.on("connect", function (connack) {
  console.log(`Connected to the broker.`);

  // Subscribe to a topic named testtopic with QoS 0
  client.subscribe(
    `${process.env.BROKER_MAIN_TOPIC}/#`,
    { qos: 0 },
    function (error, granted) {
      if (error) {
        console.log(error);
      } else {
        console.log(`${granted[0].topic} was subscribed`);
      }
    }
  );
});

client.on("reconnect", function () {
  console.log("Reconnecting...");
});

client.on("close", function () {
  console.log("Disconnected");
});

client.on("error", function (error) {
  console.log(error);
});

var app = require("./src/broker/route");

client.on("message", function (topic, payload, packet) {
  app.router(topic, payload, packet);
});
