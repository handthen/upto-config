"use strict";

import logger from "../utils/logger.js";
import utils from "../utils/index.js";
import fs from "fs";
import { createCompiler } from "../utils/webpackUtils.js";

const args = process.argv.slice(2);
const buildStats = false;
const customConfig = await utils.getUptoConfig().catch((e) => {
  logger.error(e);
  process.exit(1);
});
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
    logger.error(statsJson.errors);
    process.exit(1);
  }
  if (buildStats) {
    fs.writeFileSync(process.cwd() + "/build-stats.json", statsJson);
  }
  console.log("✅ success:", stats.compilation.outputOptions.path);
});
