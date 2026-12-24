/*
 * Webpack config. In csm_web, Django serves the HTML page and the API; here,
 * webpack-dev-server serves the page and `mock_api/` stands in for Django.
 */
const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { mountMockApi } = require("./mock_api/server");

module.exports = {
  entry: "./csm_web/frontend/src/index.tsx",
  output: {
    path: path.resolve(__dirname, "dist"),
    publicPath: "/"
  },
  resolve: {
    extensions: [".tsx", ".ts", ".js", ".json", ".scss"]
  },
  devtool: "eval-source-map",
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        include: path.resolve(__dirname, "csm_web/frontend/src"),
        use: "babel-loader"
      },
      {
        test: /\.s[ac]ss$|\.css$/i,
        use: ["style-loader", "css-loader", { loader: "sass-loader", options: { api: "modern" } }]
      }
    ]
  },
  plugins: [new HtmlWebpackPlugin({ template: "./csm_web/frontend/public/index.html" })],
  devServer: {
    port: 8080,
    open: false,
    // serve index.html for every non-API route, so react-router can handle /courses/1 etc.
    historyApiFallback: true,
    setupMiddlewares: (middlewares, devServer) => {
      mountMockApi(devServer.app);
      return middlewares;
    }
  }
};
