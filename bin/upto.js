#!/usr/bin/env node
"use strict";

import spawn from "cross-spawn";
import logger from "../utils/logger.js";
import path from "path";
import { fileURLToPath } from "url";
import "../utils/paths.js";

const fullScriptArgv = ["start", "build"];
const dirname = fileURLToPath(import.meta.url);
const args = process.argv.slice(2);
const scriptIndex = args.findIndex((x) => fullScriptArgv.includes(x));
const script = scriptIndex === -1 ? args[0] : args[scriptIndex];
const runArgs = scriptIndex > 0 ? args.slice(0, scriptIndex) : [];
const scriptArgs = args.slice(scriptIndex + 1)
const modeIndex = scriptArgs.findIndex(item=>item=='--mode')
if(modeIndex!=-1){
  const env = scriptArgs[modeIndex + 1]
  if(env&&env.slice(0,2)!='--'){
    process.env['MODE'] = env
  }
}
process.env.NODE_ENV = script == "start" ? "development" : "production";
try {
  const scriptPath = path.resolve(dirname, "../../script", script + ".js");
  spawn.sync(
    process.execPath,
    runArgs.concat(scriptPath).concat(scriptArgs),
    { stdio: "inherit" }
  );
} catch (error) {
  logger.error(error);
}
