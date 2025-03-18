"use strict";
import baseConfig from "../config/webpack.config.js";
import prodConfig from "../config/webpack.prod.js";
import devConfig from "../config/webpack.dev.js";
import { merge } from "webpack-merge";
import webpack from "webpack";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import net from "net";
import appConfig from "../utils/paths.js";
import HtmlWebpackPlugin from "html-webpack-plugin";
import logger from "./logger.js";

const dirname = fileURLToPath(import.meta.url);
const fullFix = ["js", "mjs"];

const isTTY = process.stdout.isTTY;

const formatConfig = (customConfig) => {
  const deleteKeys = ["htmlConfig"];
  Object.keys(customConfig).forEach((key) => {
    if (deleteKeys.indexOf(key) != -1) {
      delete customConfig[key];
    }
  });
  return customConfig;
};

function createCompiler(options) {
  const customConfig = options.customConfig;
  const { htmlConfig = {} } = customConfig;
  const htmlPlugin = new HtmlWebpackPlugin({
    filename: "index.html",
    template: htmlConfig.appTemplate || appConfig.appTemplate,
    title: htmlConfig.appTitle || appConfig.appTitle,
    minify:
      options.env === "development"
        ? {}
        : {
            removeComments: true, //移出注释
            collapseWhitespace: true, //删除空白符合换行符
            removeAttributeQuotes: true, //移除属性引号
          },
  });
  const resultConfig = formatConfig(customConfig);
  const config = merge(
    baseConfig,
    options.env == "development" ? devConfig : prodConfig,
    resultConfig || {}
  );
  config.plugins.unshift(htmlPlugin);
  const compiler = webpack(config);
  // compiler.hooks.done.tap("done", clearConsole);

  return compiler;
}

function watchFile(server, envStr) {
  const filePath = path.resolve(__dirname, "../../", `webpack.${envStr}.ts`);
  if (!watcher) {
    let webpackServer = server;
    watcher = fs.watchFile(filePath, (p, n) => {
      webpackServer.close(async () => {
        exec(`taskkill /PID ${process.env.PORT} /F`, async () => {
          webpackServer = await start();
        });
      });
    });
  }
}

function getLocalIp() {
  const os = require("os");
  const networkInterfaces = os.networkInterfaces();
  let localIP = "";

  // 遍历所有网络接口
  for (const key in networkInterfaces) {
    const interfaces = networkInterfaces[key];
    // 过滤 IPv4 地址且不是回环地址
    const filteredInterfaces =
      interfaces.find((iface) => {
        return iface.family === "IPv4" && !iface.internal;
      }) || {};

    if (filteredInterfaces.address) {
      localIP = filteredInterfaces.address;
      break; // 找到第一个合适的地址即可
    }
  }
  localIP && (process.env.L_IP_ = localIP);
  return localIP;
}
function clearConsole() {
  if (isTTY) {
    process.stdout.write(
      process.platform === "win32" ? "\x1B[2J\x1B[0f" : "\x1B[2J\x1B[3J\x1B[H"
    );
  }
}
function getPort(port, host = "localhost") {
  return new Promise((resolve, reject) => {
    const server = net
      .createServer()
      .once("error", (err) => {
        if (err.code === "EADDRINUSE") {
          port++;
          getPort(port).then(resolve, reject);
        } else {
          reject(port);
        }
      })
      .once("listening", (e) => {
        server.close(() => {
          resolve(port);
        });
      });

    server.listen(port, host);
  });
}

function getUptoConfig() {
  return new Promise((resolve, reject) => {
    const flag = fullFix.some((item) => {
      const filePath = path.resolve(process.cwd(), "upto.config." + item);
      if (fs.existsSync(filePath)) {
        const href = pathToFileURL(filePath).href;
        import(href).then((result) => {
          resolve(result.default);
        }, reject);
        return true;
      }
    });
    if (!flag) {
      resolve({});
    }
  });
}

export default {
  clearConsole,
  createCompiler,
  getLocalIp,
  watchFile,
  getPort,
  getUptoConfig,
};
