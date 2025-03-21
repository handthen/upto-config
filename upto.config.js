import { uptoConfig } from "./script/index.js";

export default uptoConfig({
  htmlConfig: {
    template: "./index.html",
  },
  output: {
    path: path.resolve("dist"),
    filename: "js/[name].[contenthash:5].js",
    clean: true,
  },
});
