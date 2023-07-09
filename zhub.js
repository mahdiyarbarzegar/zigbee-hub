require("dotenv").config();

const mqtt = require("mqtt"); // require mqtt
const Semaphore = require("./src/utils/semaphore.utils");
const Broker = require("./src/broker/mqtt.broker");
var Event = require("./src/broker/event.broker");
const ScenarioProcessor = require("./src/processor/scenario.processor");

let semaphore = new Semaphore.Semaphore(1);

const url = `mqtt://${process.env.HOST}:${process.env.PORT}`;

const options = {
  clean: true,
  connectTimeout: 4000,
};

Broker.connect(url, options).then((client) => {
  Event(client, semaphore);
});

ScenarioProcessor(semaphore);
