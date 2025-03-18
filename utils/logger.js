"use strict";

const logger = {
  error(error) {
    console.log("\x1b[31m", error, "\x1b[0m");
  },
  info(info) {
    console.log(info);
  },
  success(text) {
    console.log("\x1b[32m", text, "\x1b[0m");
  },
};

export default logger;
