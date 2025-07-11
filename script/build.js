"use strict";

import logger from "../utils/logger.js";
import utils from "../utils/index.js";
import fs from "fs";
import { createCompiler } from "../utils/webpackUtils.js";

const args = process.argv.slice(2);
const buildStats = false;
let customConfig = await utils.getUptoConfig().catch((e) => {
  logger.error(e);
  process.exit(1);
});
if (!customConfig) {
  logger.info("upto-config.js not content");
  customConfig = {};
}
const uptoExtends = customConfig.uptoExtends || {};
delete customConfig.uptoExtends;
const compiler = createCompiler({
  env: process.env.NODE_ENV,
  customConfig,
  uptoExtends,
});
compiler.run((err, stats) => {
  if (err) {
    logger.error(err);
  }
  const statsJson = stats.toJson();

  if (stats.hasErrors()) {
    statsJson.errors.forEach((err) => logger.error(err.message));
    process.exit(1);
  }
  if (buildStats) {
    fs.writeFileSync(process.cwd() + "/build-stats.json", statsJson);
  }
  console.log("✅ success:", stats.compilation.outputOptions.path);
});
