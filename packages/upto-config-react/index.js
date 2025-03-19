
import utils from "upto-config/utils/index.js";

export default function (options) {
  const packageJson = utils.getPackageJson();
  const { devDependencies = {}, dependencies = {} } = packageJson;
  const modules = Object.keys(Object.assign({}, devDependencies, dependencies));
  const isTypescript = modules.includes("typescript");
  const presets = [];
  if (isTypescript) {
    presets.push("@babel/preset-typescript");
  }

  const compileLoader =
    options.env == "development"
      ? {
          loader: "esbuild-loader",
          options: {
            loader: isTypescript ? "tsx" : "jsx",
            target: "es2015",
          },
        }
      : {
          loader: "babel-loader",
          options: {
            cacheDirectory: true,
            presets: [
              [
                "@babel/preset-env",
                {
                  useBuiltIns: "usage",
                  corejs: 3,
                  modules: false,
                },
              ],
              "@babel/preset-react",
              ...presets,
            ],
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
        };

  return {
    resolve: {
      extensions: [".ts", ".tsx", ".js", ".jsx"],
      plugins: options.env === "development" ? [...esbuildOptions.plugins] : [],
    },
    module: {
      rules: [
        {
          test: /\.(ts|tsx|js|jsx)$/,
          exclude: /node_modules/,
          use: [compileLoader],
        },
      ],
    },
  };
}
