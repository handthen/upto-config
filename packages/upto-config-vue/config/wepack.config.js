import { VueLoaderPlugin } from "vue-loader";
export default {
  module: {
    rules: [
      {
        test: /\.vue$/i,
        loader: "vue-loader",
      },
    ],
  },
  plugins: [new VueLoaderPlugin()],
};
