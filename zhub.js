const mqtt = require("mqtt"); // require mqtt
require("dotenv").config();
const Broker = require("./src/broker/mqtt.broker");
var Event = require("./src/broker/event.broker");

const url = `mqtt://${process.env.HOST}:${process.env.PORT}`;

const options = {
  // Clean session
  clean: true,
  connectTimeout: 4000,
};

Broker.connect(url, options).then((client) => {
  Event(client);
});
