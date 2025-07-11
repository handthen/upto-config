import ESLintPlugin from "eslint-webpack-plugin";
import { existsSync } from "fs";
import webpack from "webpack";

const eslintConfig = [".eslintrc.js", ".eslintrc.config.js"];
const isEslint = eslintConfig.some((file) => existsSync(file));

const plugins = [];
if (isEslint) {
  plugins.push(new ESLintPlugin());
}

/**
 * @type {import("../types.d.ts").UptoConfig}
 */
export default {
  cache: { type: "filesystem" },
  mode: "development",

  module: {
    rules: [
      {
        test: /\.module\.(css|scss)$/,
        use: [
          "style-loader",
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
      {
        test: /\.(css|scss)$/,
        exclude: /\.module\.(css|scss)$/, // 排除 .module.scss 文件
        use: [
          "style-loader",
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
      {
        test: /\.(ts|tsx|js|jsx)$/,
        exclude: /node_modules/,
        use: [
          {
            loader: "esbuild-loader",
            options: {
              target: "es2015", // 设置编译目标为 ES2015 语法
            },
          },
        ],
      },
    ],
  },
  plugins: [...plugins, new webpack.HotModuleReplacementPlugin()],
};
