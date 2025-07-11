import path from "path";
import MiniCssExtractPlugin from "mini-css-extract-plugin";
import CssMinimizerPlugin from "css-minimizer-webpack-plugin";
import cryptoUtil from "crypto";
import { fileURLToPath } from "url";

const runPath = path.resolve(fileURLToPath(import.meta.url), "../../");

const isModuleCSS = (module) => {
  return (
    // mini-css-extract-plugin
    module.type === `css/mini-extract` ||
    // extract-css-chunks-webpack-plugin (old)
    module.type === `css/extract-chunks` ||
    // extract-css-chunks-webpack-plugin (new)
    module.type === `css/extract-css-chunks`
  );
};
const maxAsyncRequest = 20;
const minSize = 1024 * 20;

/**
 * @type {import("../types.d.ts").UptoConfig}
 */
export default {
  mode: "production",
  module: {
    rules: [
      {
        test: /\.module\.(css|scss)$/,
        use: [
          {
            loader: MiniCssExtractPlugin.loader,
            options: {
              // 在按需加载时，使用下面的选项来保持 CSS 的文件名和路径与原来的 CSS 文件一致
              publicPath: (resourcePath, context) => {
                return path.relative(path.dirname(resourcePath), context) + "/";
              },
            },
          },
          {
            loader: "css-loader",
            options: {
              modules: {
                localIdentName: "[local]-[hash:5]",
              },
            },
          },
          "sass-loader",
        ],
      },
      {
        test: /\.(css|scss)$/,
        exclude: /\.module\.(css|scss)$/, // 排除 .module.scss 文件
        use: [
          {
            loader: MiniCssExtractPlugin.loader,
            options: {
              // 在按需加载时，使用下面的选项来保持 CSS 的文件名和路径与原来的 CSS 文件一致
              publicPath: (resourcePath, context) => {
                return path.relative(path.dirname(resourcePath), context) + "/";
              },
            },
          },
          {
            loader: "css-loader",
            options: {
              modules: {
                localIdentName: "[local]",
              },
            },
          },
          "sass-loader",
        ],
      },
      // {
      //   test: /\.(ts|tsx|js|jsx)$/,
      //   exclude: /node_modules/,
      //   use: [
      //     {
      //       loader: "esbuild-loader",
      //       options: {
      //         target: "es2015", // 设置编译目标为 ES2015 语法
      //       },
      //     },
      //   ],
      // },
      {
        test: /\.(ts|tsx|js|jsx)$/,
        exclude: /node_modules/,
        use: [
          {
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
              root: path.resolve(runPath, "node_modules"),
              plugins: [
                [
                  "import",
                  {
                    libraryName: "antd",
                    css: true,
                    style: "css",
                  },
                ],
                ["@babel/plugin-proposal-class-properties", { loose: true }], // 无需构造函数中初始化属性
                ["@babel/plugin-proposal-private-methods", { loose: true }], // #
                [
                  "@babel/plugin-proposal-private-property-in-object",
                  { loose: true },
                ], // #
                ["@babel/plugin-transform-runtime"],
              ],
            },
          },
        ],
      },
    ],
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: "static/css/[name].[contenthash:5].css",
      chunkFilename: "static/css/[name].[contenthash:5].css",
    }),
    new CssMinimizerPlugin(),
  ],
  // "cheap-module-source-map"
  devtool: false,
  optimization: {
    runtimeChunk: "single",
    splitChunks: {
      minSize,
      maxAsyncRequests: maxAsyncRequest,
      maxInitialRequests: maxAsyncRequest,
      cacheGroups: {
        default: false,
        defaultVendors: false,
        lib: {
          chunks: "all",
          test(module) {
            const identifier = module.identifier();
            return (
              module.size() > minSize &&
              /\\node_modules[\\\\?]/.test(identifier)
            );
          },
          name(module) {
            const hash = cryptoUtil.createHash("sha1");
            if (isModuleCSS(module)) {
              module.updateHash(hash);
            } else {
              if (!module.libIdent) {
                throw new Error(
                  `Encountered unknown module type: ${module.type}. Please check webpack.prod.ts.`
                );
              }
              hash.update(module.libIdent({ context: process.cwd() }));
            }
            return `lib.${hash.digest("hex").substring(0, 8)}`;
          },
          priority: 3,
          minChunks: 1,
          reuseExistingChunk: true,
        },
        shared: {
          chunks: "all",
          name(module, chunks = []) {
            const hash = cryptoUtil.createHash("sha1");
            hash.update(
              chunks.reduce((chunkStr, chunk) => (chunkStr += chunk.name), "")
            );
            return `shared.${hash.digest("hex").slice(0, 8)}${
              isModuleCSS(module) ? ".css" : ""
            }`;
          },
          priority: 1,
          minChunks: 2,
          reuseExistingChunk: true,
        },
      },
    },
    minimize: true, // 这个选项确保代码被压缩
    minimizer: [
      //   new TerserPlugin({
      //     // 在这里可以配置 TerserWebpackPlugin
      //     terserOptions: {
      //       format: {
      //         comments: false, // 移除注释
      //       },
      //     },
      //     extractComments: false, // 不将注释提取到单独的文件中
      //   }),
    ],
  },
  stats: "errors-only",
  performance: {
    hints: false,
  },
};
