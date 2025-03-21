import type { Configuration } from "webpack"
import type HtmlWebpackPluginfrom from "html-webpack-plugin"

declare interface UptoConfig extends Configuration{
    htmlConfig:htmlConfig,
    uptoExtends:UptoConfig | ((options:options)=>UptoConfig)
}

declare interface options {
    env:string
}

interface htmlConfig extends HtmlWebpackPluginfrom.Options  {}


declare module "upto-config" {
    export function uptoConfig(config: UptoConfig): UptoConfig;
  }