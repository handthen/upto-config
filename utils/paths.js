"use strict";
import { realpathSync } from "fs";
import { resolve } from "path";

const appDir = realpathSync(process.cwd());
const entry = "src/index.js";

export const resolveApp = (path) => resolve(appDir, path);

const paths = {
  appEntry: resolveApp(entry),
  appOutput: resolveApp("dist"),
  appTitle: "upto",
  appFavicon: resolveApp("public/favicon.ico"),
  appTemplate: resolveApp("public/index.html"),
  appSrc: resolveApp("src"),
};

export default paths;
