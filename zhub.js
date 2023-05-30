const mqtt = require("mqtt"); // require mqtt
require("dotenv").config();
const Broker = require("./src/broker/mqtt.broker");
var Event = require("./src/broker/event.broker");

Broker.connect(process.env.HOST, process.env.PORT).then((client) => {
  Event(client);
});
