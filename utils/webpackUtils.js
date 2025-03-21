import baseConfig from "../config/webpack.config.js";
import prodConfig from "../config/webpack.prod.js";
import devConfig from "../config/webpack.dev.js";
import { merge } from "webpack-merge";
import webpack from "webpack";
import appConfig from "../utils/paths.js";
import HtmlWebpackPlugin from "html-webpack-plugin";
import logger from "./logger.js";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";

const formatConfig = (customConfig, options) => {
  const { htmlConfig = {} } = customConfig;
  const deleteKeys = ["htmlConfig"];
  const htmlPlugin = new HtmlWebpackPlugin({
    filename: "index.html",
    template: appConfig.appTemplate,
    title: appConfig.appTitle,
    favicon: appConfig.appFavicon,
    minify:
      options.env === "development"
        ? {}
        : {
            removeComments: true,
            collapseWhitespace: true,
            removeAttributeQuotes: true,
          },
    ...(htmlConfig || {}),
  });
  if (!customConfig.plugins) {
    customConfig.plugins = [];
  }
  customConfig.plugins.push(htmlPlugin);
  Object.keys(customConfig).forEach((key) => {
    if (deleteKeys.indexOf(key) != -1) {
      delete customConfig[key];
    }
  });
  return merge({}, customConfig);
};

const formatExtends = (extend = {}, options) => {
  if (typeof extend == "function") {
    const option = { env: process.env.NODE_ENV };
    extend = extend(option);
  }
  return extend;
};

export function createCompiler(options) {
  const customConfig = options.customConfig;
  const resultConfig = formatConfig(customConfig, options);
  const extendConfig = formatExtends(options.uptoExtends, options);
  const config = merge(
    baseConfig,
    options.env == "development" ? devConfig : prodConfig,
    extendConfig,
    resultConfig || {}
  );
  const compiler = webpack(config);
  // compiler.hooks.done.tap("done", clearConsole);

  return compiler;
}

export function getEnvConfig() {
  const env = process.env.NODE_ENV;
  const mode = process.env.MODE;
  let envName = "";
  if (mode) {
    envName = `.env.${mode}`;
  } else {
    const envStr = env == "development" ? "dev" : "prod";
    envName = `.env.${envStr}`;
  }
  const envPath = path.resolve(process.cwd(), envName);
  const { parsed = {} } = dotenv.config({ path: envPath });
  return parsed;
}
