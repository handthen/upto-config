import path from "path"
import webpack from "webpack"
import webpackBar from "webpackbar"
import TsconfigPathsPlugin from "tsconfig-paths-webpack-plugin"
import appConfig from "../utils/paths.js"
import utils from "../utils/index.js"
import { fileURLToPath } from "url"
import { getEnvConfig } from "../utils/webpackUtils.js"

const __dirname = process.cwd()
const runPath = path.resolve(fileURLToPath(import.meta.url), "../../")

const packageJson = utils.getPackageJson()
const { devDependencies = {}, dependencies = {} } = packageJson
const modules = Object.keys(Object.assign({}, devDependencies, dependencies))
const isTypescript = modules.includes("typescript")

const envVars = getEnvConfig()

const defauleMeta = {}
for (let key in envVars) {
  if (Object.hasOwn(envVars, key)) {
    defauleMeta[key] = JSON.stringify(envVars[key])
  }
}

const compileLoader =
  process.env.NODE_ENV == "development"
    ? {
        loader: "esbuild-loader",
        options: {
          target: "es2015", // 设置编译目标为 ES2015 语法
        },
      }
    : {
        loader: "babel-loader",
        options: {
          cacheDirectory: true, //缓存
          presets: [
            [
              "@babel/preset-env",
              {
                useBuiltIns: "usage",
                corejs: 3,
                modules: false,
              },
            ],
          ],
          plugins: [
            ["@babel/plugin-proposal-class-properties", { loose: true }], // 无需构造函数中初始化属性
            ["@babel/plugin-proposal-private-methods", { loose: true }], // #
            [
              "@babel/plugin-proposal-private-property-in-object",
              { loose: true },
            ], // #
            ["@babel/plugin-transform-runtime"],
          ],
        },
      }

const esbuildOptions = {
  compileLoader,
  plugins: [],
}

if (isTypescript) {
  esbuildOptions.plugins.push(new TsconfigPathsPlugin())
}
/**
 * @type {import("../types.d.ts").UptoConfig}
 */
export default {
  context: process.cwd(),
  entry: appConfig.appEntry, //入口文件
  resolveLoader: {
    modules: [path.resolve(runPath, "node_modules")],
  },
  output: {
    //出口
    path: appConfig.appOutput,
    filename: "js/[name].[contenthash:5].js",
    clean: true,
    // publicPath: JSON.parse(envs.BASENAME)
    // assetModuleFilename: "static/images/[name].[contenthash:5][ext]",
  },
  //loader
  module: {
    unknownContextCritical: false,
    //配置loader规则
    rules: [
      {
        test: /\.(png|jpg|gif|webp|jpeg|svg)$/,
        type: "asset",
        generator: {
          filename: "static/images/[contenthash][ext][query]",
        },
        parser: {
          //设置解析器
          dataUrlCondition: {
            //设置解析条件
            maxSize: 50 * 1024,
          },
        },
      },
      {
        test: /\.(eot|ttf|woff|woff2)$/,
        type: "asset",
        generator: {
          filename: "static/fonts/[contenthash][ext][query]",
        },
      },
    ],
  },
  //插件
  plugins: [
    new webpackBar({
      name: "嘤嘤嘤-------",
      color: "green",
      basic: false,
      stream: false,
      reporters: ["fancy"], // 'fancy' 只显示一个最新进度
      // reports:[]//自定义
    }),
    new webpack.DefinePlugin({
      NODE_ENV: JSON.stringify(process.env.NODE_ENV), //`'${process.env.NODE_ENV}'`
      ...defauleMeta,
    }),
  ],
  resolve: {
    extensions: [".ts", ".tsx", ".js", ".jsx"],
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
    plugins:
      process.env.NODE_ENV === "development" ? [...esbuildOptions.plugins] : [],
  },
  stats: "errors-only",
}
