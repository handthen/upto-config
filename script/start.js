"use strict"

import logger from "../utils/logger.js"
import webpackDevServer from "webpack-dev-server"
import utils from "../utils/index.js"
import { createCompiler } from "../utils/webpackUtils.js"

const serverConfig = {
  historyApiFallback: true,
  compress: true,
  port: 9090,
  liveReload: true,
  host: "localhost",
  hot: true,
  client: {
    progress: false,
  },
}

try {
  start()
} catch (error) {
  logger.error(error)
}

async function start() {
  let customConfig = await utils.getUptoConfig().catch((e) => {
    logger.error(e)
    process.exit(1)
  })
  if (!customConfig) {
    logger.info("upto-config.js not content")
    customConfig = {}
  }
  const uptoExtends = customConfig.uptoExtends || {}
  delete customConfig.uptoExtends
  const compiler = createCompiler({
    env: process.env.NODE_ENV,
    customConfig,
    uptoExtends: uptoExtends,
  })

  const port = await utils.getPort(serverConfig.port, serverConfig.host)

  serverConfig.port = port
  const webpackServer = new webpackDevServer(serverConfig, compiler)

  webpackServer.startCallback((err) => {
    utils.clearConsole()
    if (process.env.CI !== "true") {
      process.stdin.on("end", function () {
        webpackServer.close()
        process.exit(0)
      })
    }
  })
}
