"use strict";

import logger from "../utils/logger.js";
import utils from "../utils/index.js";

process.env.NODE_ENV = "production";

const customConfig = await utils.getUptoConfig().catch((e) => {
  logger.error(e);
  process.exit(1);
});

const compiler = utils.createCompiler({
  env: process.env.NODE_ENV,
  customConfig,
});
compiler.run((err, state) => {
  if (err) {
    logger.error(err);
  }
  console.log("✅ success:", state.compilation.outputOptions.path);
});
