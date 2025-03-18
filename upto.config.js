import path from "path";
import { uptoConfig } from "./script/index.js";

export default uptoConfig({
  entry: "./index",
  htmlConfig: {

  },
  output: {
    path: path.resolve("dist"),
    filename: "js/[name].[contenthash:5].js",
    clean: true,
  },
});
