import type { Configuration } from "webpack"

declare interface UptoConfig extends Configuration{
    htmlConfig:htmlConfig,
    uptoExtends:{}
}

interface htmlConfig  {
    appTitle:string,
    appTemplate:string,
    appTitle:string
}