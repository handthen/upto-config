import { uptoConfig } from "./script/index.js"

export default uptoConfig({
  entry: "./index",
  htmlConfig: {
    template: "./index.html",
    inject:'body'
  },
  
})
