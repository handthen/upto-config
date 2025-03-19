import type { Configuration } from "webpack"

declare interface UptoConfig extends Configuration{
    htmlConfig:htmlConfig,
    uptoExtends:UptoConfig | ((options:any)=>UptoConfig)
}

interface htmlConfig  {
    appTitle:string,
    appTemplate:string,
}


declare module "upto-config" {
    export function uptoConfig(config: UptoConfig): UptoConfig;
  }