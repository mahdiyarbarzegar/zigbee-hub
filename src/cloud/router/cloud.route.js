module.exports = {
  router: async function (topic, payload, packet, Queues) {
    try {
      console.log(JSON.parse(payload.toString()));

      const header_topic = topic.split("/")[0];
      const body_topic = topic.split("/").slice(1).join("/");

      switch (header_topic) {
        default: {
          break;
        }
      }
    } catch (error) {
      console.log(error);
    }
  },
};
